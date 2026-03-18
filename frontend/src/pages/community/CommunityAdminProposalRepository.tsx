import React, { useState, useRef, useEffect, useMemo } from "react";
import CommunitySidebar from "../../components/community/CommunitySidebar";
import CommunityTopBar from "../../components/community/CommunityTopbar";
import CommunityRightPanel from "../../components/community/CommunityRightPanel";
import {
  MoreVertical, FileText, Eye, CheckCircle, XCircle, Clock,
  FileUp, SearchX, X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../App";
import "../../index.css";
import { proposalAPI } from "../../api/proposal.api";
import { joinRequestAPI } from "../../api/joinRequest.api";
import { sponsorAPI } from "../../api/sponsor.api";
import { meetingAPI, Meeting } from "../../api/meeting.api";
import { useNavigate, useLocation } from "react-router-dom";

/* ---------- Types ---------- */
type ProposalStatus  = "DRAFT" | "SENT";
type SponsorDecision = "ACCEPTED" | "REJECTED" | "PENDING";

type Proposal = {
  id: number;
  event: string;
  category: string;
  budget: number;
  sponsor?: string;
  status: ProposalStatus;
  sponsorDecision: SponsorDecision;
  deadline?: string;
  lastEdited: string;
  pdfFile?: File | string;
};

type JoinRequest = { id: number; name: string; email: string; };
type Sponsor     = { id: number; name: string; };

// ✅ Convert UTC date string to Colombo local date "YYYY-MM-DD"
const toColomboDate = (dateStr: string): string => {
  if (!dateStr) return "";
  const date = new Date(dateStr);
  return date.toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
};

const CommunityAdminProposalRepository: React.FC = () => {
  const { isDarkMode } = useTheme();
  const navigate  = useNavigate();
  const location  = useLocation();

  const middlePanelBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const cardBg        = isDarkMode ? "bg-gray-900" : "bg-white";

  /* ---------- State ---------- */
  const [searchText, setSearchText]                         = useState("");
  const [proposals, setProposals]                           = useState<Proposal[]>([]);
  const [showCreateProposalForm, setShowCreateProposalForm] = useState(false);
  const [activeEventMenu, setActiveEventMenu]               = useState<number | null>(null);
  const [aiSuggestions, setAiSuggestions]                   = useState<any[]>([]);
  const [showAISuggestions, setShowAISuggestions]           = useState(false);
  const [editingProposalId, setEditingProposalId]           = useState<number | null>(null);
  const [isSidebarOpen, setIsSidebarOpen]                   = useState(false);
  const [decisionFilter, setDecisionFilter]                 = useState<SponsorDecision | "ALL">("ALL");
  const [isRightPanelOpen, setIsRightPanelOpen]             = useState(false);
  const [joinRequests, setJoinRequests]                     = useState<JoinRequest[]>([]);
  const [sponsorList, setSponsorList]                       = useState<Sponsor[]>([]);
  const [sponsorSearchTerm, setSponsorSearchTerm]           = useState("");
  const [showSponsorDropdown, setShowSponsorDropdown]       = useState(false);
  const [loading, setLoading]                               = useState(true);
  const [error, setError]                                   = useState("");
  const [submitting, setSubmitting]                         = useState(false);

  const [filterCompany, setFilterCompany]   = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  // ✅ Meeting state
  const [meetings, setMeetings]                         = useState<Meeting[]>([]);
  const [selectedDateMeetings, setSelectedDateMeetings] = useState<Meeting[]>([]);
  const [showMeetingModal, setShowMeetingModal]         = useState(false);

  const [newProposal, setNewProposal] = useState<Partial<Proposal>>({
    event: "", category: "", budget: undefined, sponsorDecision: "PENDING",
  });

  const createRef          = useRef<HTMLDivElement>(null);
  const sponsorDropdownRef = useRef<HTMLDivElement>(null);

  /* ---------- Validation ---------- */
  const isFormValid = useMemo(() => (
    newProposal.event?.trim() !== "" &&
    newProposal.category?.trim() !== "" &&
    (newProposal.budget ?? 0) > 0 &&
    newProposal.pdfFile !== undefined &&
    (newProposal.sponsor?.trim() !== "" && newProposal.sponsor !== undefined)
  ), [newProposal]);

  /* ---------- Routing Sync ---------- */
  useEffect(() => {
    setShowCreateProposalForm(location.pathname.endsWith("/create-proposal"));
  }, [location.pathname]);

  const handleSetShowForm = (show: boolean) => {
    setShowCreateProposalForm(show);
    navigate(show ? "/communityadmin/proposal/create-proposal" : "/communityadmin/proposal");
  };

  /* ---------- Fetch Data ---------- */
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const proposalsData = await proposalAPI.getAll({ status: "ALL" });
        setProposals(proposalsData.map((p: any) => ({
          id: p.id,
          event: p.event_name,
          category: p.category || "",
          budget: p.budget,
          sponsor: p.sponsor_name,
          status: p.status.toUpperCase() as ProposalStatus,
          sponsorDecision: p.sponsor_decision.toUpperCase() as SponsorDecision,
          deadline: p.deadline,
          lastEdited: new Date(p.last_edited || p.created_at).toLocaleDateString(),
          pdfFile: p.pdf_file_url,
        })));

        const requests = await joinRequestAPI.getAll();
        setJoinRequests(requests);

        const sponsors = await sponsorAPI.getAll();
        setSponsorList(sponsors.map((s: any) => ({
          id: s.user_id,
          name: s.company_name || s.name,
        })));
      } catch (err: any) {
        console.error("Failed to fetch data:", err);
        setError(err.error || "Failed to load proposals");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /* ---------- ✅ Fetch Meetings ---------- */
  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const res = await meetingAPI.getBooked();
        // ✅ Handle both array response and {data: [...]} response
        const data: Meeting[] = Array.isArray(res) ? res : (res?.data || []);
        console.log("✅ Admin meetings fetched:", data.length);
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
  const sponsorNames = useMemo(() =>
    [...new Set(sponsorList.map(s => s.name))].sort()
  , [sponsorList]);

  const categoryOptions = useMemo(() =>
    [...new Set(proposals.map(p => p.category).filter(Boolean))].sort()
  , [proposals]);

  /* ---------- Handlers ---------- */
  const handleAcceptRequest = async (id: number) => {
    try { await joinRequestAPI.accept(id); setJoinRequests(prev => prev.filter(r => r.id !== id)); }
    catch (err: any) { console.error(err); }
  };

  const handleRejectRequest = async (id: number) => {
    try { await joinRequestAPI.reject(id); setJoinRequests(prev => prev.filter(r => r.id !== id)); }
    catch (err: any) { console.error(err); }
  };

  const stats = useMemo(() => ({
    total:    proposals.length,
    pending:  proposals.filter(p => p.sponsorDecision === "PENDING").length,
    accepted: proposals.filter(p => p.sponsorDecision === "ACCEPTED").length,
    rejected: proposals.filter(p => p.sponsorDecision === "REJECTED").length,
  }), [proposals]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (createRef.current && !createRef.current.contains(e.target as Node)) {
        if (!sponsorDropdownRef.current?.contains(e.target as Node)) closeForm();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filteredSponsors = useMemo(() => {
    if (!sponsorSearchTerm) return [];
    return sponsorList
      .filter(s => s.name.toLowerCase().includes(sponsorSearchTerm.toLowerCase()))
      .slice(0, 5);
  }, [sponsorSearchTerm, sponsorList]);

  const handleViewPDF = (p: Proposal) => {
    if (!p.pdfFile) return;
    const fileURL = p.pdfFile instanceof File
      ? URL.createObjectURL(p.pdfFile)
      : p.pdfFile.startsWith("http") ? p.pdfFile : `http://localhost:5001${p.pdfFile}`;
    window.open(fileURL, "_blank");
  };

  const filteredProposals = useMemo(() => proposals.filter(p => {
    const matchesSearch   = p.event.toLowerCase().includes(searchText.toLowerCase());
    const matchesDecision = decisionFilter === "ALL" || p.sponsorDecision === decisionFilter;
    const matchesCompany  = filterCompany === "" || p.sponsor === filterCompany;
    const matchesCategory = filterCategory === "" || p.category === filterCategory;
    return matchesSearch && matchesDecision && matchesCompany && matchesCategory;
  }), [proposals, searchText, decisionFilter, filterCompany, filterCategory]);

  const saveProposal = async (status: "DRAFT" | "SENT") => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append("event_name", (newProposal.event || "").trim());
      formData.append("category",   (newProposal.category || "").trim());
      formData.append("budget",     String(newProposal.budget));
      formData.append("status",     status.toLowerCase());
      if (newProposal.deadline) formData.append("deadline", newProposal.deadline);
      if (newProposal.sponsor && status === "SENT") {
        const sel = sponsorList.find(s => s.name === newProposal.sponsor);
        if (sel) { formData.append("sponsor_id", String(sel.id)); formData.append("sponsor_name", sel.name); }
      }
      if (newProposal.pdfFile instanceof File) formData.append("pdf", newProposal.pdfFile);

      const toProposal = (r: any): Proposal => ({
        id: r.id, event: r.event_name, category: r.category, budget: r.budget,
        sponsor: r.sponsor_name,
        status: r.status.toUpperCase() as ProposalStatus,
        sponsorDecision: r.sponsor_decision.toUpperCase() as SponsorDecision,
        deadline: r.deadline,
        lastEdited: new Date(r.last_edited || r.created_at).toLocaleDateString(),
        pdfFile: r.pdf_file_url,
      });

      if (editingProposalId) {
        const updated = await proposalAPI.update(editingProposalId, formData);
        setProposals(prev => prev.map(p => p.id === editingProposalId ? toProposal(updated) : p));
      } else {
        const created = await proposalAPI.create(formData);
        setProposals(prev => [toProposal(created), ...prev]);
      }
      closeForm();
    } catch (err: any) {
      console.error("Save proposal error:", err);
      alert(err.error || "Failed to save proposal");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this proposal?")) return;
    try {
      await proposalAPI.delete(id);
      setProposals(proposals.filter(p => p.id !== id));
      setActiveEventMenu(null);
    } catch (err: any) { alert(err.error || "Failed to delete proposal"); }
  };

  const handleAIMatch = async () => {
    if (!newProposal.event || !newProposal.category || !newProposal.budget) {
      alert("Event name, category, and budget are required for AI matching"); return;
    }
    try {
      const suggestions = await proposalAPI.aiMatch({
        event_name: newProposal.event, category: newProposal.category, budget: newProposal.budget,
      });
      setAiSuggestions(suggestions);
      setShowAISuggestions(true);
    } catch (err: any) { alert(err.error || "AI matching failed"); }
  };

  const closeForm = () => {
    handleSetShowForm(false);
    setEditingProposalId(null);
    setShowAISuggestions(false);
    setActiveEventMenu(null);
    setSponsorSearchTerm("");
    setShowSponsorDropdown(false);
    setNewProposal({ event: "", category: "", budget: undefined, sponsorDecision: "PENDING", pdfFile: undefined });
  };

  const renderDecisionLabel = (decision: SponsorDecision) => {
    const map = {
      ACCEPTED: { color: "text-green-600", icon: CheckCircle, text: "Accepted" },
      REJECTED: { color: "text-red-600",   icon: XCircle,     text: "Rejected" },
      PENDING:  { color: "text-amber-500", icon: Clock,        text: "Pending"  },
    };
    const { color, icon: Icon, text } = map[decision];
    return (
      <span className={`flex items-center gap-1 ${color} text-xs font-bold uppercase`}>
        <Icon size={14} /> {text}
      </span>
    );
  };

  /* ---------- Cards ---------- */
  const renderCards = () => {
    if (loading) return (
      <div className="flex flex-col items-center justify-center py-24">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#04445F] mb-4" />
        <p className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Loading proposals...</p>
      </div>
    );

    if (error) return (
      <div className="flex flex-col items-center justify-center py-24 text-red-500">
        <p className="text-base font-bold mb-1">Failed to load</p>
        <p className="text-xs mb-4">{error}</p>
        <button onClick={() => window.location.reload()}
          className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600">Retry</button>
      </div>
    );

    if (filteredProposals.length === 0) return (
      <div className="flex flex-col items-center justify-center py-16">
        <SearchX size={40} className="opacity-20 mb-2" />
        <p className="text-xs font-medium italic">No proposals found.</p>
      </div>
    );

    return (
      <>
        {filteredProposals.map((p, i) => (
          <motion.div key={`prop-${p.id}`}
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05 }} layout
            className={`relative rounded-xl border p-4 md:p-5 shadow-sm ${
              isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
            }`}>
            <div className="flex items-start justify-between">
              <div className="flex gap-3 md:gap-4">
                <div className={`p-2 md:p-3 rounded-lg ${isDarkMode ? "bg-blue-900/30 text-white" : "bg-blue-50 text-[#04445F]"}`}>
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className={`font-bold text-sm md:text-base ${isDarkMode ? "text-white" : "text-[#04445F]"}`}>{p.event}</h3>
                  <p className={`text-[10px] md:text-xs mt-1 uppercase font-bold ${isDarkMode ? "text-gray-400" : "text-[#04445F]"}`}>
                    {p.category} • LKR {p.budget.toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 md:gap-3">
                <span className={`px-2 md:px-3 py-1 rounded-full text-[9px] font-black uppercase ${
                  p.status === "DRAFT" ? "bg-gray-100 text-gray-500" : "bg-blue-100 text-blue-700"
                }`}>
                  {p.status === "SENT" ? "SUBMITTED" : "DRAFT"}
                </span>
                <button onClick={() => setActiveEventMenu(activeEventMenu === p.id ? null : p.id)}
                  className={`p-1 ${isDarkMode ? "text-white" : "text-[#04445F]"}`}>
                  <MoreVertical size={16} />
                </button>
                {activeEventMenu === p.id && (
                  <div className={`absolute right-5 mt-24 w-36 rounded-lg shadow-xl z-50 py-1 ${
                    isDarkMode ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-200"
                  }`}>
                    <button onClick={() => {
                      setNewProposal({ event: p.event, category: p.category, budget: p.budget, sponsor: p.sponsor, deadline: p.deadline, pdfFile: p.pdfFile });
                      setSponsorSearchTerm(p.sponsor || "");
                      setEditingProposalId(p.id);
                      handleSetShowForm(true);
                      setActiveEventMenu(null);
                    }} className={`w-full px-4 py-2 text-left text-xs font-bold ${isDarkMode ? "text-white" : "text-[#04445F] hover:bg-gray-100"}`}>
                      Edit
                    </button>
                    <button onClick={() => handleDelete(p.id)} className="w-full px-4 py-2 text-left text-xs text-red-600">
                      Delete
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className={`mt-3 md:mt-4 grid grid-cols-2 gap-3 text-[10px] p-2 rounded-lg border ${
              isDarkMode ? "bg-gray-800 text-gray-400" : "bg-gray-50 text-gray-600"
            }`}>
              <div><span className="font-bold uppercase">Sponsor:</span> {p.sponsor || "TBD"}</div>
              <div className="text-right uppercase">
                {p.status === "DRAFT" ? "Last Edited:" : "Deadline:"}{" "}
                {p.status === "DRAFT" ? p.lastEdited : p.deadline || "N/A"}
              </div>
            </div>

            <div className="mt-3 md:mt-4 pt-3 border-t flex items-center justify-between">
              <button onClick={() => handleViewPDF(p)} disabled={!p.pdfFile}
                className={`flex items-center gap-1 text-[10px] font-bold ${
                  p.pdfFile ? (isDarkMode ? "text-white" : "text-[#04445F] hover:opacity-80") : "text-gray-400"
                }`}>
                <Eye size={14} /> {p.pdfFile ? "VIEW PDF" : "NO PDF"}
              </button>
              <div className="text-right uppercase">{renderDecisionLabel(p.sponsorDecision)}</div>
            </div>
          </motion.div>
        ))}
      </>
    );
  };

  /* ---------- Main Render ---------- */
  return (
    <div className="flex h-screen overflow-hidden">
      <CommunitySidebar isMobileOpen={isSidebarOpen} onMobileClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <CommunityTopBar
          searchText={searchText}
          setSearchText={setSearchText}
          showCreateButton
          onCreateClick={() => handleSetShowForm(true)}
          notifications={joinRequests}
          onAccept={handleAcceptRequest}
          onReject={handleRejectRequest}
          setIsRightPanelOpen={() => setIsRightPanelOpen(true)}
          isSidebarOpen={isSidebarOpen}
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {/* Create / Edit Modal */}
        <AnimatePresence>
          {showCreateProposalForm && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                onClick={closeForm} className="absolute inset-0 bg-black/40 backdrop-blur-md" />
              <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }} ref={createRef}
                className={`relative w-full max-w-3xl rounded-2xl shadow-2xl border overflow-hidden flex flex-col max-h-[90vh] ${
                  isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
                }`}>
                <div className={`px-6 py-4 border-b flex justify-between items-center ${
                  isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"
                }`}>
                  <h2 className={`text-xl font-bold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}>
                    {editingProposalId ? "Edit Proposal Details" : "Create New Event Proposal"}
                  </h2>
                  <button onClick={closeForm} className={`p-2 rounded-full hover:bg-gray-200/20 transition-colors ${isDarkMode ? "text-white" : "text-gray-600"}`}>
                    <X size={24} />
                  </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-4">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 flex items-center gap-1">
                          Event Name <span className="text-red-500 text-sm">*</span>
                        </label>
                        <input placeholder="Enter event name" value={newProposal.event || ""}
                          onChange={e => setNewProposal(prev => ({ ...prev, event: e.target.value }))}
                          className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                            isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"
                          }`} />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 flex items-center gap-1">
                          Category <span className="text-red-500 text-sm">*</span>
                        </label>
                        <input placeholder="e.g. Workshop, Conference" value={newProposal.category || ""}
                          onChange={e => setNewProposal(prev => ({ ...prev, category: e.target.value }))}
                          className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                            isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"
                          }`} />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 flex items-center gap-1">
                            Budget (LKR) <span className="text-red-500 text-sm">*</span>
                          </label>
                          <input type="number" placeholder="0" value={newProposal.budget || ""}
                            onChange={e => setNewProposal(prev => ({ ...prev, budget: Number(e.target.value) }))}
                            className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                              isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"
                            }`} />
                        </div>
                        <div>
                          <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">Submission Deadline</label>
                          <input type="date" value={newProposal.deadline || ""}
                            onChange={e => setNewProposal(prev => ({ ...prev, deadline: e.target.value }))}
                            className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none transition-all ${
                              isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"
                            }`} />
                        </div>
                      </div>
                      <div className={`p-6 border-2 border-dashed rounded-xl text-center transition-all ${
                        isDarkMode ? "border-gray-700 hover:border-blue-500 bg-gray-800/50" : "border-gray-300 hover:border-blue-500 bg-gray-50"
                      }`}>
                        <label className="cursor-pointer">
                          <FileUp className="mx-auto mb-2 text-blue-500" size={32} />
                          <span className="text-xs font-semibold block flex justify-center items-center gap-1">
                            {newProposal.pdfFile ? (newProposal.pdfFile as File).name || "PDF attached" : "Upload PDF Proposal"}
                            {!newProposal.pdfFile && <span className="text-red-500 text-sm">*</span>}
                          </span>
                          <input type="file" accept="application/pdf" className="hidden"
                            onChange={e => setNewProposal(prev => ({ ...prev, pdfFile: e.target.files?.[0] }))} />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <button onClick={handleAIMatch} disabled={submitting}
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white mt-6 py-3 rounded-xl font-bold text-sm shadow-lg hover:opacity-90 transition-opacity">
                        ✨ Generate AI Sponsor Matches
                      </button>

                      {showAISuggestions && (
                        <div className={`border rounded-xl p-3 max-h-48 overflow-y-auto space-y-2 ${
                          isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-100 border-gray-200"
                        }`}>
                          {aiSuggestions.map(s => (
                            <div key={`sug-${s.id}`} className={`flex justify-between items-center p-3 rounded-lg border ${
                              isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
                            }`}>
                              <div>
                                <p className="text-xs font-bold">{s.name}</p>
                                <p className="text-[10px] text-green-500 font-bold">{s.score}% Match Score</p>
                              </div>
                              <button onClick={() => { setNewProposal(prev => ({ ...prev, sponsor: s.name })); setSponsorSearchTerm(s.name); }}
                                className="text-[10px] bg-blue-600 text-white px-3 py-1.5 rounded-lg font-bold">Select</button>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="relative" ref={sponsorDropdownRef}>
                        <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 flex items-center gap-1">
                          Target Sponsor Agency <span className="text-red-500 text-sm">*</span>
                        </label>
                        <div className="relative">
                          <input type="text" placeholder="Type to search registered sponsors..."
                            value={sponsorSearchTerm || newProposal.sponsor || ""}
                            onFocus={() => setShowSponsorDropdown(true)}
                            onChange={e => { setSponsorSearchTerm(e.target.value); setNewProposal(prev => ({ ...prev, sponsor: "" })); setShowSponsorDropdown(true); }}
                            className={`w-full border rounded-xl pl-4 pr-10 py-2.5 text-sm outline-none transition-all ${
                              isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"
                            }`} />
                          {newProposal.sponsor && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2">
                              <CheckCircle size={16} className="text-green-500" />
                            </div>
                          )}
                        </div>
                        <AnimatePresence>
                          {showSponsorDropdown && filteredSponsors.length > 0 && (
                            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                              className={`absolute z-[110] w-full mt-1 border rounded-xl shadow-xl overflow-hidden ${
                                isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
                              }`}>
                              {filteredSponsors.map(s => (
                                <button key={`dropdown-sp-${s.id}`}
                                  onClick={() => { setNewProposal(prev => ({ ...prev, sponsor: s.name })); setSponsorSearchTerm(s.name); setShowSponsorDropdown(false); }}
                                  className={`w-full text-left px-4 py-3 text-sm transition-colors flex items-center gap-2 ${
                                    isDarkMode ? "hover:bg-gray-700 text-gray-200" : "hover:bg-blue-50 text-gray-700"
                                  }`}>
                                  <div className="w-2 h-2 rounded-full bg-blue-500" /> {s.name}
                                </button>
                              ))}
                            </motion.div>
                          )}
                        </AnimatePresence>
                        {sponsorSearchTerm && filteredSponsors.length === 0 && !newProposal.sponsor && (
                          <p className="text-[10px] text-amber-500 font-medium mt-1 ml-1 italic">
                            No registered sponsor found with this name.
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className={`px-6 py-4 border-t flex justify-end gap-3 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50"}`}>
                  <button onClick={() => saveProposal("DRAFT")} disabled={submitting}
                    className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                      isDarkMode ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"
                    }`}>
                    {submitting ? "Saving..." : "Keep as Draft"}
                  </button>
                  <button onClick={() => saveProposal("SENT")} disabled={!isFormValid || submitting}
                    className={`px-6 py-2.5 rounded-xl text-sm font-bold shadow-lg transition-all ${
                      isFormValid && !submitting ? "bg-[#04445F] text-white hover:bg-[#065a7e]" : "bg-gray-400 text-gray-200 cursor-not-allowed opacity-50"
                    }`}>
                    {submitting ? "Sending..." : "Submit Proposal"}
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        <div className="flex flex-1 overflow-hidden">
          <div className={`flex-1 p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6 overflow-y-auto scrollbar-none ${middlePanelBg}`}>
            <div className="flex flex-wrap items-center gap-2">
              <div className={`${cardBg} p-1 sm:p-1.5 rounded-lg sm:rounded-xl shadow-sm border ${
                isDarkMode ? "border-gray-700" : "border-slate-200"
              } flex gap-1 sm:gap-2 overflow-x-auto scrollbar-none`}>
                {([
                  { label: "ALL",      count: stats.total,    dot: "bg-blue-400"  },
                  { label: "PENDING",  count: stats.pending,  dot: "bg-amber-400" },
                  { label: "ACCEPTED", count: stats.accepted, dot: "bg-green-400" },
                  { label: "REJECTED", count: stats.rejected, dot: "bg-red-400"   },
                ] as const).map(item => (
                  <button key={item.label} onClick={() => setDecisionFilter(item.label as SponsorDecision | "ALL")}
                    className={`flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                      decisionFilter === item.label ? "bg-[#04445F] text-white shadow-md" : isDarkMode ? "text-gray-400 hover:bg-gray-700" : "text-gray-500 hover:bg-gray-100"
                    }`}>
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${item.dot} ${decisionFilter === item.label ? "opacity-100" : "opacity-50"}`} />
                    {item.label}
                    <span className={`text-[9px] font-black px-1.5 py-0.5 rounded-full ${
                      decisionFilter === item.label ? "bg-white/20 text-white" : isDarkMode ? "bg-gray-700 text-gray-300" : "bg-gray-100 text-gray-500"
                    }`}>{item.count}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 md:space-y-4 pb-10">
              <AnimatePresence>{renderCards()}</AnimatePresence>
            </div>
          </div>

          {/* ✅ CommunityRightPanel with calendar events and date click handler */}
          <CommunityRightPanel
            isDarkMode={isDarkMode}
            isMobileOpen={isRightPanelOpen}
            onClose={() => setIsRightPanelOpen(false)}
            onDateClick={handleDateClick}
            calendarEvents={calendarEvents}
            sponsors={sponsorNames}
            categories={categoryOptions}
            filterCompany={filterCompany}
            filterCategory={filterCategory}
            onCompanyChange={setFilterCompany}
            onCategoryChange={setFilterCategory}
            onFilterReset={() => { setFilterCompany(""); setFilterCategory(""); }}
          />
        </div>
      </div>

      {/* ✅ Meeting Details Modal — Community Admin view */}
      <AnimatePresence>
        {showMeetingModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-[200] flex items-center justify-center p-4"
            onClick={() => setShowMeetingModal(false)}>
            <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }} onClick={e => e.stopPropagation()}
              className={`rounded-2xl shadow-2xl w-full max-w-md p-6 ${isDarkMode ? "bg-gray-900 border border-gray-700" : "bg-white"}`}>
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className={`text-lg font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>📅 Meetings</h2>
                  <p className={`text-xs mt-0.5 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                    {toColomboDate(selectedDateMeetings[0]?.meeting_date)}
                  </p>
                </div>
                <button onClick={() => setShowMeetingModal(false)}
                  className={`p-2 rounded-full transition-colors ${isDarkMode ? "hover:bg-gray-700 text-white" : "hover:bg-gray-100 text-gray-700"}`}>
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                {selectedDateMeetings.map(meeting => (
                  <div key={meeting.id} className={`p-4 rounded-xl border ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}>
                    <p className={`font-bold text-sm ${isDarkMode ? "text-white" : "text-gray-900"}`}>{meeting.title}</p>
                    {meeting.description && (
                      <p className={`text-xs mt-1 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>{meeting.description}</p>
                    )}
                    <div className={`mt-2 space-y-1 text-xs ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                      <p>🕐 {meeting.start_time?.slice(0, 5)} – {meeting.end_time?.slice(0, 5)}</p>
                      <p>🏢 Sponsor: {(meeting as any).sponsor_name || (meeting as any).company_name || "Sponsor"}</p>
                      <p>📋 {meeting.community_name || "Community"}</p>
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
    </div>
  );
};

export default CommunityAdminProposalRepository;