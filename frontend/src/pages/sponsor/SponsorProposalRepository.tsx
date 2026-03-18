import React, { useState, useMemo, useEffect } from "react";
import SponsorSidebar from "../../components/sponsor/SponsorSidebar";
import SponsorRightPanel from "../../components/sponsor/SponsorRightPanel";
import LinkaraAIWidget from "../../components/sponsor/LinkaraAIWidget";
import {
  FileText, Eye, CheckCircle, XCircle, Clock, SearchX, Check, X, CheckSquare,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../App";
import "../../index.css";
import SponsorTopBar from "../../components/sponsor/SponsorTopbar";
import { proposalAPI } from "../../api/proposal.api";
import { meetingAPI, Meeting } from "../../api/meeting.api";

/* ---------- Types ---------- */
type SponsorDecision = "ACCEPTED" | "REJECTED" | "PENDING";

type ReceivedProposal = {
  id: number;
  communityName: string;
  event: string;
  category: string;
  budget: number;
  dateReceived: string;
  sponsorDecision: SponsorDecision;
  pdfFile: string;
};

// ✅ Convert UTC date string to Colombo local date "YYYY-MM-DD"
const toColomboDate = (dateStr: string): string => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
};

const SponsorProposalRepository: React.FC = () => {
  const { isDarkMode } = useTheme();
  const [searchText, setSearchText]             = useState("");
  const [decisionFilter, setDecisionFilter]     = useState<SponsorDecision | "ALL">("ALL");
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen]       = useState(false);
  const [selectedIds, setSelectedIds]           = useState<number[]>([]);
  const [proposals, setProposals]               = useState<ReceivedProposal[]>([]);
  const [loading, setLoading]                   = useState(true);
  const [error, setError]                       = useState("");
  const [submitting, setSubmitting]             = useState(false);

  const [filterCommunity, setFilterCommunity] = useState("");
  const [filterCategory, setFilterCategory]   = useState("");

  // ✅ Meeting state
  const [meetings, setMeetings]                         = useState<Meeting[]>([]);
  const [selectedDateMeetings, setSelectedDateMeetings] = useState<Meeting[]>([]);
  const [showMeetingModal, setShowMeetingModal]         = useState(false);

  const middlePanelBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const cardBg        = isDarkMode ? "bg-gray-900" : "bg-white";

  /* ---------- Fetch Proposals ---------- */
  useEffect(() => {
    const fetchProposals = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await proposalAPI.getReceived();
        setProposals(data.map((p: any) => ({
          id: p.id,
          communityName: p.community_name,
          event: p.event_name,
          category: p.category || "",
          budget: p.budget,
          dateReceived: new Date(p.created_at).toLocaleDateString(),
          sponsorDecision: p.sponsor_decision.toUpperCase() as SponsorDecision,
          pdfFile: p.pdf_file_url || "#",
        })));
      } catch (err: any) {
        console.error("Failed to fetch proposals:", err);
        setError(err.error || "Failed to load proposals");
      } finally {
        setLoading(false);
      }
    };
    fetchProposals();
  }, []);

  /* ---------- ✅ Fetch Meetings ---------- */
  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const res = await meetingAPI.getMy();
        // ✅ Handle both array response and {data: [...]} response
        const data: Meeting[] = Array.isArray(res) ? res : (res?.data || []);
        console.log("✅ Meetings fetched:", data.length);
        setMeetings(data);
      } catch (err) {
        console.error("❌ Failed to fetch meetings:", err);
      }
    };

    fetchMeetings();

    // ✅ Re-fetch when AI books a meeting
    window.addEventListener("meetingBooked", fetchMeetings);
    return () => window.removeEventListener("meetingBooked", fetchMeetings);
  }, []);

  /* ---------- ✅ Convert meetings to calendar events (Colombo timezone) ---------- */
  const calendarEvents = useMemo(() =>
    meetings.map(m => ({
      id: m.id,
      eventDate: toColomboDate(m.meeting_date),
      title: m.title,
      is_own_event: true,
    }))
  , [meetings]);

  /* ---------- ✅ Handle calendar date click ---------- */
  const handleDateClick = (date: Date) => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const dayMeetings = meetings.filter(m => toColomboDate(m.meeting_date) === dateStr);
    if (dayMeetings.length > 0) {
      setSelectedDateMeetings(dayMeetings);
      setShowMeetingModal(true);
    }
  };

  /* ---------- Derived filter options ---------- */
  const communityOptions = useMemo(() =>
    [...new Set(proposals.map(p => p.communityName).filter(Boolean))].sort()
  , [proposals]);

  const categoryOptions = useMemo(() =>
    [...new Set(proposals.map(p => p.category).filter(Boolean))].sort()
  , [proposals]);

  /* ---------- Stats ---------- */
  const stats = useMemo(() => ({
    total:    proposals.length,
    pending:  proposals.filter(p => p.sponsorDecision === "PENDING").length,
    accepted: proposals.filter(p => p.sponsorDecision === "ACCEPTED").length,
    rejected: proposals.filter(p => p.sponsorDecision === "REJECTED").length,
  }), [proposals]);

  /* ---------- Filtered List ---------- */
  const filteredProposals = useMemo(() => proposals.filter(p => {
    const matchesSearch =
      p.event.toLowerCase().includes(searchText.toLowerCase()) ||
      p.communityName.toLowerCase().includes(searchText.toLowerCase());
    const matchesDecision  = decisionFilter === "ALL" || p.sponsorDecision === decisionFilter;
    const matchesCommunity = filterCommunity === "" || p.communityName === filterCommunity;
    const matchesCategory  = filterCategory === ""  || p.category === filterCategory;
    return matchesSearch && matchesDecision && matchesCommunity && matchesCategory;
  }), [proposals, searchText, decisionFilter, filterCommunity, filterCategory]);

  /* ---------- Handlers ---------- */
  const handleDecision = async (id: number, decision: SponsorDecision) => {
    try {
      setSubmitting(true);
      if (decision === "ACCEPTED") await proposalAPI.accept(id);
      else if (decision === "REJECTED") await proposalAPI.reject(id);
      setProposals(prev => prev.map(p => p.id === id ? { ...p, sponsorDecision: decision } : p));
      setSelectedIds(prev => prev.filter(sid => sid !== id));
    } catch (err: any) {
      console.error("Failed to update proposal:", err);
      alert(err.error || "Failed to update proposal");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkDecision = async (decision: SponsorDecision) => {
    if (selectedIds.length === 0) return;
    try {
      setSubmitting(true);
      const idsToUpdate = [...selectedIds];
      if (decision === "ACCEPTED") await proposalAPI.bulkAccept(idsToUpdate);
      else if (decision === "REJECTED") await proposalAPI.bulkReject(idsToUpdate);
      setProposals(prev => prev.map(p => idsToUpdate.includes(p.id) ? { ...p, sponsorDecision: decision } : p));
      setSelectedIds([]);
    } catch (err: any) {
      console.error("Failed to bulk update proposals:", err);
      alert(err.error || "Failed to bulk update proposals");
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds(prev => prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]);
  };

  const handleViewPDF = (pdfUrl: string) => {
    const url = pdfUrl.startsWith("http") ? pdfUrl : `http://localhost:5001${pdfUrl}`;
    window.open(url, "_blank");
  };

  /* ---------- Cards ---------- */
  const renderCards = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#04445F] mb-4" />
          <p className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
            Loading proposals...
          </p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-24 text-red-500">
          <p className="text-base font-bold mb-1">Failed to load</p>
          <p className="text-xs mb-4">{error}</p>
          <button onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600">
            Retry
          </button>
        </div>
      );
    }

    if (filteredProposals.length === 0) {
      return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-16 sm:py-24 text-gray-400">
          <SearchX size={40} className="sm:w-12 sm:h-12 opacity-20 mb-4" />
          <h3 className="text-base sm:text-lg font-bold">No Proposals Received</h3>
          <p className="text-xs sm:text-sm italic text-center px-4">
            New proposals will appear here once submitted by communities.
          </p>
        </motion.div>
      );
    }

    return (
      <>
        {filteredProposals.map(p => (
          <motion.div key={p.id}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, x: -20, transition: { duration: 0.3 } }}
            layout
            className={`group relative rounded-lg sm:rounded-xl border-2 transition-all duration-200 ${
              selectedIds.includes(p.id)
                ? "border-[#04445F] shadow-lg"
                : `${cardBg} shadow-sm ${isDarkMode ? "border-gray-700" : "border-slate-200"}`
            } p-3 sm:p-4 md:p-5`}
          >
            {p.sponsorDecision === "PENDING" && (
              <div className="absolute top-3 sm:top-4 md:top-5 left-[-10px] sm:left-[-12px] md:left-[-15px] z-10">
                <button onClick={() => toggleSelect(p.id)}
                  className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                    selectedIds.includes(p.id)
                      ? "bg-[#04445F] border-[#04445F] text-white"
                      : `${isDarkMode ? "bg-gray-800 border-gray-600" : "bg-white border-gray-300"} text-transparent hover:border-[#04445F]`
                  }`}>
                  <Check size={12} className="sm:w-3.5 sm:h-3.5" strokeWidth={4} />
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
              <div className="flex gap-3 sm:gap-4 min-w-0 flex-1">
                <div className={`p-2 sm:p-3 ${isDarkMode ? "bg-blue-900/20" : "bg-blue-50"} rounded-lg flex-shrink-0 self-start`}>
                  <FileText className="text-[#04445F] w-5 h-5 sm:w-6 sm:h-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className={`font-bold text-sm sm:text-base leading-tight ${isDarkMode ? "text-white" : "text-gray-900"} line-clamp-2`}>
                    {p.event}
                  </h3>
                  <p className="text-[10px] sm:text-xs text-[#04445F] font-black uppercase mt-1 truncate">
                    {p.communityName}
                  </p>
                  <p className="text-[9px] sm:text-[10px] text-gray-400 font-bold mt-0.5 truncate">
                    {p.category} • LKR {p.budget.toLocaleString()}
                  </p>
                </div>
              </div>

              <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 sm:text-right">
                <p className="text-[8px] sm:text-[9px] text-gray-400 font-black mb-0 sm:mb-1 uppercase">Status</p>
                {p.sponsorDecision === "ACCEPTED" ? (
                  <span className="text-green-600 text-[10px] sm:text-xs font-black tracking-tighter flex items-center gap-1">
                    <CheckCircle size={12} /><span className="hidden sm:inline">Accepted</span>
                  </span>
                ) : p.sponsorDecision === "REJECTED" ? (
                  <span className="text-red-600 text-[10px] sm:text-xs font-black tracking-tighter flex items-center gap-1">
                    <XCircle size={12} /><span className="hidden sm:inline">Rejected</span>
                  </span>
                ) : (
                  <span className="text-amber-500 text-[10px] sm:text-xs font-black tracking-tighter flex items-center gap-1">
                    <Clock size={12} /><span className="hidden sm:inline">Pending</span>
                  </span>
                )}
              </div>
            </div>

            <div className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
              <button onClick={() => handleViewPDF(p.pdfFile)}
                className={`w-full py-2 sm:py-2.5 ${
                  isDarkMode ? "bg-gray-800 border-gray-700 text-gray-200" : "bg-gray-50 border-gray-200 text-gray-700"
                } border rounded-lg flex items-center justify-center gap-2 text-[10px] sm:text-xs font-bold hover:bg-opacity-80 transition-all`}>
                <Eye size={14} />
                <span className="hidden sm:inline">VIEW PROPOSAL PDF</span>
                <span className="sm:hidden">VIEW PDF</span>
              </button>

              {p.sponsorDecision === "PENDING" && (
                <div className="flex gap-2 sm:gap-3">
                  <button onClick={() => handleDecision(p.id, "ACCEPTED")} disabled={submitting}
                    className="flex-1 py-2 sm:py-2.5 bg-green-600 text-white rounded-lg flex items-center justify-center gap-1.5 text-[10px] sm:text-xs font-bold hover:bg-green-700 active:scale-95 transition-all disabled:opacity-50">
                    <Check size={14} /><span className="hidden sm:inline">ACCEPT</span>
                  </button>
                  <button onClick={() => handleDecision(p.id, "REJECTED")} disabled={submitting}
                    className="flex-1 py-2 sm:py-2.5 bg-red-600 text-white rounded-lg flex items-center justify-center gap-1.5 text-[10px] sm:text-xs font-bold hover:bg-red-700 active:scale-95 transition-all disabled:opacity-50">
                    <X size={14} /><span className="hidden sm:inline">REJECT</span>
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </>
    );
  };

  /* ---------- Main Render ---------- */
  return (
    <div className={`flex h-screen overflow-hidden ${isDarkMode ? "bg-gray-900" : "bg-gray-100"}`}>
      <SponsorSidebar isMobileOpen={isSidebarOpen} onMobileClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <SponsorTopBar
          searchText={searchText}
          setSearchText={setSearchText}
          setIsRightPanelOpen={() => setIsRightPanelOpen(true)}
          isSidebarOpen={isSidebarOpen}
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        <div className="flex flex-1 overflow-hidden">
          <div className={`flex-1 p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6 overflow-y-auto scrollbar-none ${middlePanelBg}`}>

            {/* FILTER TABS */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
              <div className={`${cardBg} p-1 sm:p-1.5 rounded-lg sm:rounded-xl shadow-sm border ${
                isDarkMode ? "border-gray-700" : "border-slate-200"
              } w-full sm:w-fit flex gap-1 sm:gap-2 overflow-x-auto scrollbar-none`}>
                {([
                  { label: "ALL",      count: stats.total,    dot: "bg-blue-400"  },
                  { label: "PENDING",  count: stats.pending,  dot: "bg-amber-400" },
                  { label: "ACCEPTED", count: stats.accepted, dot: "bg-green-400" },
                  { label: "REJECTED", count: stats.rejected, dot: "bg-red-400"   },
                ] as const).map(item => (
                  <button key={item.label}
                    onClick={() => setDecisionFilter(item.label as SponsorDecision | "ALL")}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                      decisionFilter === item.label
                        ? "bg-[#04445F] text-white shadow-md"
                        : isDarkMode ? "text-gray-400 hover:bg-gray-700" : "text-gray-500 hover:bg-gray-100"
                    }`}>
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${item.dot} ${
                      decisionFilter === item.label ? "opacity-100" : "opacity-50"
                    }`} />
                    {item.label}
                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                      decisionFilter === item.label
                        ? "bg-white/20 text-white"
                        : isDarkMode ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-500"
                    }`}>
                      {item.count}
                    </span>
                  </button>
                ))}
              </div>

              {selectedIds.length > 0 && (
                <button onClick={() => setSelectedIds([])}
                  className="text-[10px] sm:text-xs font-bold text-red-500 hover:underline">
                  Deselect All ({selectedIds.length})
                </button>
              )}
            </div>

            {/* CARDS */}
            <div className="space-y-3 sm:space-y-4 pb-24 sm:pb-32">
              <AnimatePresence>{renderCards()}</AnimatePresence>
            </div>
          </div>

          {/* ✅ SponsorRightPanel with calendar events and date click handler */}
          <SponsorRightPanel
            isDarkMode={isDarkMode}
            isMobileOpen={isRightPanelOpen}
            onClose={() => setIsRightPanelOpen(false)}
            communities={communityOptions}
            categories={categoryOptions}
            filterCommunity={filterCommunity}
            filterCategory={filterCategory}
            onCommunityChange={setFilterCommunity}
            onCategoryChange={setFilterCategory}
            onFilterReset={() => { setFilterCommunity(""); setFilterCategory(""); }}
            calendarEvents={calendarEvents}
            onDateClick={handleDateClick}
          />
        </div>

        {/* FLOATING BULK ACTION BAR */}
        <AnimatePresence>
          {selectedIds.length > 0 && (
            <motion.div
              initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }}
              className="fixed bottom-4 sm:bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-[100] w-[95%] sm:w-auto px-2 sm:px-0"
            >
              <div className="bg-[#04445F] text-white px-3 sm:px-4 md:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 md:gap-8 border border-white/10">
                <div className="flex items-center gap-2 sm:gap-3 sm:border-r border-white/20 sm:pr-4 md:pr-8">
                  <div className="bg-white/20 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                    <CheckSquare size={18} className="sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold leading-tight">{selectedIds.length} Selected</p>
                    <p className="text-[9px] sm:text-[10px] opacity-70">Bulk decisions</p>
                  </div>
                </div>
                <div className="flex gap-2 sm:gap-3 flex-1">
                  <button onClick={() => handleBulkDecision("ACCEPTED")} disabled={submitting}
                    className="flex-1 sm:flex-none bg-green-500 hover:bg-green-600 px-3 sm:px-4 md:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50">
                    <CheckCircle size={14} />
                    {submitting ? "APPROVING..." : "APPROVE ALL"}
                  </button>
                  <button onClick={() => handleBulkDecision("REJECTED")} disabled={submitting}
                    className="flex-1 sm:flex-none bg-red-500 hover:bg-red-600 px-3 sm:px-4 md:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-50">
                    <XCircle size={14} />
                    {submitting ? "REJECTING..." : "REJECT ALL"}
                  </button>
                </div>
                <button onClick={() => setSelectedIds([])}
                  className="absolute top-2 right-2 sm:relative sm:top-auto sm:right-auto p-1.5 sm:p-2 hover:bg-white/10 rounded-lg transition-colors">
                  <X size={18} className="sm:w-5 sm:h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ✅ Meeting Details Modal — Sponsor view */}
      <AnimatePresence>
        {showMeetingModal && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4"
            onClick={() => setShowMeetingModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              onClick={e => e.stopPropagation()}
              className={`rounded-2xl shadow-2xl w-full max-w-md p-6 ${
                isDarkMode ? "bg-gray-900 border border-gray-700" : "bg-white"
              }`}
            >
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className={`text-lg font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                    📅 Meetings
                  </h2>
                  <p className={`text-xs mt-0.5 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                    {toColomboDate(selectedDateMeetings[0]?.meeting_date)}
                  </p>
                </div>
                <button onClick={() => setShowMeetingModal(false)}
                  className={`p-2 rounded-full transition-colors ${
                    isDarkMode ? "hover:bg-gray-700 text-white" : "hover:bg-gray-100 text-gray-700"
                  }`}>
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {selectedDateMeetings.map(meeting => (
                  <div key={meeting.id}
                    className={`p-4 rounded-xl border ${
                      isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"
                    }`}>
                    <p className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                      {meeting.title}
                    </p>
                    {meeting.description && (
                      <p className={`text-xs mt-1 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                        {meeting.description}
                      </p>
                    )}
                    <div className={`mt-2 space-y-1 text-xs ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                      <p>🕐 {meeting.start_time?.slice(0, 5)} – {meeting.end_time?.slice(0, 5)}</p>
                      <p>👤 Admin: {meeting.admin_name || "Community Admin"}</p>
                      <p>🏢 {meeting.community_name || "Community"}</p>
                    </div>
                    {meeting.meet_link && (
                      <a href={meeting.meet_link} target="_blank" rel="noreferrer"
                        className="mt-2 inline-block text-xs text-blue-500 hover:underline font-bold">
                        🔗 Join Meeting
                      </a>
                    )}
                    <div className="mt-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        meeting.status === "confirmed" ? "bg-green-100 text-green-700" :
                        meeting.status === "cancelled" ? "bg-red-100 text-red-700" :
                        "bg-amber-100 text-amber-700"
                      }`}>
                        {meeting.status?.toUpperCase()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <LinkaraAIWidget />
    </div>
  );
};

export default SponsorProposalRepository;