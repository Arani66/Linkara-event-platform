import React, { useState, useMemo, useEffect } from "react";
import SponsorSidebar from "../../components/sponsor/SponsorSidebar";
import RightPanel from "../../components/RightPanel";
import LinkaraAIWidget from "../../components/sponsor/LinkaraAIWidget";
import {
  FileText,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  SearchX,
  FileBarChart,
  Check,
  X,
  CheckSquare,
} from "lucide-react";
import communityLogo from "../../assets/IEEE-Logo.png";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../App";
import "../../index.css";
import SponsorTopBar from "../../components/sponsor/SponsorTopbar";
import { proposalAPI } from "../../api/proposal.api"; // ✅ ADDED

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

const SponsorProposalRepository: React.FC = () => {
  const { isDarkMode } = useTheme();
  const [searchText, setSearchText] = useState("");
  const [decisionFilter, setDecisionFilter] = useState<SponsorDecision | "ALL">("ALL");
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Selection State for Bulk Actions
  const [selectedIds, setSelectedIds] = useState<number[]>([]);

  // Track proposals that should be hidden after showing their status
  const [hiddenProposalIds, setHiddenProposalIds] = useState<number[]>([]);

  const [proposals, setProposals] = useState<ReceivedProposal[]>([]);

  // ✅ ADDED: Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const middlePanelBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";

  /* ---------- API INTEGRATION ---------- */

  // ✅ ADDED: Fetch received proposals on mount
  useEffect(() => {
    const fetchProposals = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await proposalAPI.getReceived();

        // Transform API response to component format
        const transformedProposals = data.map((p: any) => ({
          id: p.id,
          communityName: p.community_name,
          event: p.event_name,
          category: p.category || '',
          budget: p.budget,
          dateReceived: new Date(p.created_at).toLocaleDateString(),
          sponsorDecision: p.sponsor_decision.toUpperCase() as SponsorDecision,
          pdfFile: p.pdf_file_url || '#',
        }));

        setProposals(transformedProposals);
      } catch (err: any) {
        console.error('Failed to fetch proposals:', err);
        setError(err.error || 'Failed to load proposals');
      } finally {
        setLoading(false);
      }
    };

    fetchProposals();
  }, []);

  // Effect to handle delayed removal from ALL view after status change
  useEffect(() => {
    // When switching to ALL view, immediately hide all non-pending proposals
    if (decisionFilter === "ALL") {
      const nonPendingIds = proposals
        .filter((p) => p.sponsorDecision !== "PENDING")
        .map((p) => p.id);

      // Only update if there are non-pending proposals not already hidden
      const newHiddenIds = nonPendingIds.filter(
        (id) => !hiddenProposalIds.includes(id),
      );
      if (newHiddenIds.length > 0) {
        setHiddenProposalIds((prev) => [...prev, ...newHiddenIds]);
      }
      return;
    }

    // Reset hidden proposals when switching away from ALL view
    setHiddenProposalIds([]);
  }, [decisionFilter, proposals, hiddenProposalIds]);

  // Effect to handle delayed hiding after status change (only for immediate decisions)
  useEffect(() => {
    // Only in ALL view
    if (decisionFilter !== "ALL") return;

    // Find proposals that just changed to ACCEPTED or REJECTED
    const changedProposals = proposals.filter(
      (p) =>
        (p.sponsorDecision === "ACCEPTED" ||
          p.sponsorDecision === "REJECTED") &&
        !hiddenProposalIds.includes(p.id),
    );

    if (changedProposals.length > 0) {
      // Show the status for 1.5 seconds, then hide
      const timer = setTimeout(() => {
        setHiddenProposalIds((prev) => [
          ...prev,
          ...changedProposals.map((p) => p.id),
        ]);
      }, 1500);

      return () => clearTimeout(timer);
    }
  }, [proposals, decisionFilter, hiddenProposalIds]);

  /* ---------- Handlers ---------- */

  // ✅ UPDATED: Accept proposal with API call
  const handleDecision = async (id: number, decision: SponsorDecision) => {
    try {
      setSubmitting(true);

      if (decision === "ACCEPTED") {
        await proposalAPI.accept(id);
      } else if (decision === "REJECTED") {
        await proposalAPI.reject(id);
      }

      // Update local state
      setProposals((prev) =>
        prev.map((p) => (p.id === id ? { ...p, sponsorDecision: decision } : p)),
      );
      
      setSelectedIds((prev) => prev.filter((selectedId) => selectedId !== id));

      // If in ALL view, hide after 1.5s
      if (decisionFilter === "ALL") {
        setTimeout(() => {
          setHiddenProposalIds((prev) => [...prev, id]);
        }, 1500);
      }
    } catch (err: any) {
      console.error('Failed to update proposal:', err);
      alert(err.error || 'Failed to update proposal');
    } finally {
      setSubmitting(false);
    }
  };

  // ✅ UPDATED: Bulk decision with API call
  const handleBulkDecision = async (decision: SponsorDecision) => {
    if (selectedIds.length === 0) return;

    try {
      setSubmitting(true);

      const idsToUpdate = [...selectedIds];

      if (decision === "ACCEPTED") {
        await proposalAPI.bulkAccept(idsToUpdate);
      } else if (decision === "REJECTED") {
        await proposalAPI.bulkReject(idsToUpdate);
      }

      // Update local state
      setProposals((prev) =>
        prev.map((p) =>
          idsToUpdate.includes(p.id) ? { ...p, sponsorDecision: decision } : p,
        ),
      );

      setSelectedIds([]);

      // If in ALL view, hide after 1.5s
      if (decisionFilter === "ALL") {
        setTimeout(() => {
          setHiddenProposalIds((prev) => [...prev, ...idsToUpdate]);
        }, 1500);
      }
    } catch (err: any) {
      console.error('Failed to bulk update proposals:', err);
      alert(err.error || 'Failed to bulk update proposals');
    } finally {
      setSubmitting(false);
    }
  };

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  const handleViewPDF = (pdfUrl: string) => {
    const fullUrl = `http://localhost:5001${pdfUrl}`;
    console.log('🔍 Opening PDF:', fullUrl);
    window.open(fullUrl, "_blank");
  };

  const stats = useMemo(
    () => ({
      total: proposals.length,
      pending: proposals.filter((p) => p.sponsorDecision === "PENDING").length,
      accepted: proposals.filter((p) => p.sponsorDecision === "ACCEPTED")
        .length,
      rejected: proposals.filter((p) => p.sponsorDecision === "REJECTED")
        .length,
    }),
    [proposals],
  );

  const filteredProposals = proposals.filter((p) => {
    const matchesSearch =
      p.event.toLowerCase().includes(searchText.toLowerCase()) ||
      p.communityName.toLowerCase().includes(searchText.toLowerCase());

    // In ALL view, show PENDING + recently decided (not yet hidden)
    if (decisionFilter === "ALL") {
      const isHidden = hiddenProposalIds.includes(p.id);
      return matchesSearch && !isHidden;
    }

    // In specific filter views, show only matching status
    const matchesDecision = p.sponsorDecision === decisionFilter;
    return matchesSearch && matchesDecision;
  });

  // ✅ ADDED: Loading state
  if (loading) {
    return (
      <div className={`flex h-screen overflow-hidden ${isDarkMode ? "bg-gray-900" : "bg-gray-100"}`}>
        <SponsorSidebar
          isMobileOpen={isSidebarOpen}
          onMobileClose={() => setIsSidebarOpen(false)}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className={`text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#04445F] mx-auto mb-4"></div>
            <p className="text-sm font-medium">Loading proposals...</p>
          </div>
        </div>
      </div>
    );
  }

  // ✅ ADDED: Error state
  if (error) {
    return (
      <div className={`flex h-screen overflow-hidden ${isDarkMode ? "bg-gray-900" : "bg-gray-100"}`}>
        <SponsorSidebar
          isMobileOpen={isSidebarOpen}
          onMobileClose={() => setIsSidebarOpen(false)}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-red-500">
            <p className="text-lg font-bold mb-2">Error Loading Proposals</p>
            <p className="text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex h-screen overflow-hidden ${isDarkMode ? "bg-gray-900" : "bg-gray-100"}`}
    >
      <SponsorSidebar
        isMobileOpen={isSidebarOpen}
        onMobileClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0 relative">
        {/* TOP BAR */}
        <SponsorTopBar
          searchText={searchText}
          setSearchText={setSearchText}
          setIsRightPanelOpen={setIsRightPanelOpen}
          isSidebarOpen={isSidebarOpen}
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        <div className="flex flex-1 overflow-hidden">
          <div
            className={`flex-1 p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6 overflow-y-auto scrollbar-none ${middlePanelBg}`}
          >
            {/* STATS SECTION */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
              {[
                {
                  label: "Incoming",
                  value: stats.total,
                  icon: FileBarChart,
                  color: "text-blue-600",
                  bg: "bg-blue-50",
                },
                {
                  label: "To Review",
                  value: stats.pending,
                  icon: Clock,
                  color: "text-amber-600",
                  bg: "bg-amber-50",
                },
                {
                  label: "Approved",
                  value: stats.accepted,
                  icon: CheckCircle,
                  color: "text-green-600",
                  bg: "bg-green-50",
                },
                {
                  label: "Declined",
                  value: stats.rejected,
                  icon: XCircle,
                  color: "text-red-600",
                  bg: "bg-red-50",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`${cardBg} p-3 sm:p-4 rounded-lg sm:rounded-xl shadow-sm border ${
                    isDarkMode ? "border-gray-700" : "border-slate-200"
                  } flex items-center gap-2 sm:gap-4`}
                >
                  <div
                    className={`p-2 sm:p-3 rounded-lg ${item.bg} ${item.color} flex-shrink-0`}
                  >
                    <item.icon size={18} className="sm:w-5 sm:h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] sm:text-[10px] font-bold text-gray-400 uppercase tracking-wider truncate">
                      {item.label}
                    </p>
                    <p
                      className={`text-lg sm:text-xl font-black ${isDarkMode ? "text-white" : "text-gray-800"}`}
                    >
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* FILTER TABS */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-0">
              <div
                className={`${cardBg} p-1 sm:p-1.5 rounded-lg sm:rounded-xl shadow-sm border ${
                  isDarkMode ? "border-gray-700" : "border-slate-200"
                } w-full sm:w-fit flex gap-1 sm:gap-2 overflow-x-auto scrollbar-none`}
              >
                {(["ALL", "PENDING", "ACCEPTED", "REJECTED"] as const).map(
                  (status) => (
                    <button
                      key={status}
                      onClick={() => setDecisionFilter(status)}
                      className={`px-3 sm:px-5 py-1.5 sm:py-2 rounded-md sm:rounded-lg text-[10px] sm:text-xs font-bold transition-all whitespace-nowrap ${
                        decisionFilter === status
                          ? "bg-[#04445F] text-white shadow-md"
                          : `${isDarkMode ? "text-gray-400 hover:bg-gray-700" : "text-gray-500 hover:bg-gray-100"}`
                      }`}
                    >
                      {status}
                    </button>
                  ),
                )}
              </div>

              {selectedIds.length > 0 && (
                <button
                  onClick={() => setSelectedIds([])}
                  className="text-[10px] sm:text-xs font-bold text-red-500 hover:underline"
                >
                  Deselect All ({selectedIds.length})
                </button>
              )}
            </div>

            {/* PROPOSAL CARDS */}
            <div className="space-y-3 sm:space-y-4 pb-24 sm:pb-32">
              <AnimatePresence>
                {filteredProposals.length > 0 ? (
                  filteredProposals.map((p) => (
                    <motion.div
                      key={p.id}
                      id={`proposal-card-${p.id}`}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{
                        opacity: 1,
                        y: 0,
                        scale:
                          decisionFilter === "ALL" &&
                          p.sponsorDecision !== "PENDING" &&
                          !hiddenProposalIds.includes(p.id)
                            ? [1, 1.02, 1]
                            : 1,
                      }}
                      exit={{
                        opacity: 0,
                        x: -20,
                        transition: { duration: 0.3 },
                      }}
                      layout
                      className={`group relative rounded-lg sm:rounded-xl border-2 transition-all duration-200 ${
                        selectedIds.includes(p.id)
                          ? "border-[#04445F] shadow-lg"
                          : `${cardBg} shadow-sm ${isDarkMode ? "border-gray-700" : "border-slate-200"}`
                      } p-3 sm:p-4 md:p-5`}
                    >
                      {/* CHECKBOX: Only for Pending */}
                      {p.sponsorDecision === "PENDING" && (
                        <div className="absolute top-3 sm:top-4 md:top-5 left-[-10px] sm:left-[-12px] md:left-[-15px] z-10">
                          <button
                            onClick={() => toggleSelect(p.id)}
                            className={`w-5 h-5 sm:w-6 sm:h-6 rounded-md border-2 flex items-center justify-center transition-all ${
                              selectedIds.includes(p.id)
                                ? "bg-[#04445F] border-[#04445F] text-white"
                                : `${isDarkMode ? "bg-gray-800 border-gray-600" : "bg-white border-gray-300"} text-transparent hover:border-[#04445F]`
                            }`}
                          >
                            <Check
                              size={12}
                              className="sm:w-3.5 sm:h-3.5"
                              strokeWidth={4}
                            />
                          </button>
                        </div>
                      )}

                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                        {/* Left: Event Info */}
                        <div className="flex gap-3 sm:gap-4 min-w-0 flex-1">
                          <div
                            className={`p-2 sm:p-3 ${isDarkMode ? "bg-blue-900/20" : "bg-blue-50"} rounded-lg flex-shrink-0 self-start`}
                          >
                            <FileText className="text-[#04445F] w-5 h-5 sm:w-6 sm:h-6" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <h3
                              className={`font-bold text-sm sm:text-base leading-tight ${
                                isDarkMode ? "text-white" : "text-gray-900"
                              } line-clamp-2`}
                            >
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

                        {/* Right: Status Badge */}
                        <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-start gap-1 sm:text-right">
                          <p className="text-[8px] sm:text-[9px] text-gray-400 font-black mb-0 sm:mb-1 uppercase">
                            Status
                          </p>
                          {p.sponsorDecision === "ACCEPTED" ? (
                            <span className="text-green-600 text-[10px] sm:text-xs font-black tracking-tighter flex items-center gap-1">
                              <CheckCircle
                                size={12}
                                className="sm:w-3.5 sm:h-3.5"
                              />
                              <span className="hidden sm:inline">Accepted</span>
                              <span className="sm:hidden">✓</span>
                            </span>
                          ) : p.sponsorDecision === "REJECTED" ? (
                            <span className="text-red-600 text-[10px] sm:text-xs font-black tracking-tighter flex items-center gap-1">
                              <XCircle
                                size={12}
                                className="sm:w-3.5 sm:h-3.5"
                              />
                              <span className="hidden sm:inline">Rejected</span>
                              <span className="sm:hidden">✗</span>
                            </span>
                          ) : (
                            <span className="text-amber-500 text-[10px] sm:text-xs font-black tracking-tighter flex items-center gap-1">
                              <Clock size={12} className="sm:w-3.5 sm:h-3.5" />
                              <span className="hidden sm:inline">Pending</span>
                              <span className="sm:hidden">⏱</span>
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="mt-4 sm:mt-6 space-y-2 sm:space-y-3">
                        <button
                          onClick={() => handleViewPDF(p.pdfFile)}
                          className={`w-full py-2 sm:py-2.5 ${
                            isDarkMode
                              ? "bg-gray-800 border-gray-700 text-gray-200"
                              : "bg-gray-50 border-gray-200 text-gray-700"
                          } border rounded-lg flex items-center justify-center gap-2 text-[10px] sm:text-xs font-bold hover:bg-opacity-80 transition-all`}
                        >
                          <Eye size={14} className="sm:w-4 sm:h-4" />
                          <span className="hidden sm:inline">
                            VIEW PROPOSAL PDF
                          </span>
                          <span className="sm:hidden">VIEW PDF</span>
                        </button>

                        {p.sponsorDecision === "PENDING" && (
                          <div className="flex gap-2 sm:gap-3">
                            <button
                              onClick={() => handleDecision(p.id, "ACCEPTED")}
                              disabled={submitting}
                              className="flex-1 py-2 sm:py-2.5 bg-green-600 text-white rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-bold hover:bg-green-700 shadow-sm active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <Check size={14} className="sm:w-4 sm:h-4" />
                              <span className="hidden sm:inline">ACCEPT</span>
                              <span className="sm:hidden">✓</span>
                            </button>
                            <button
                              onClick={() => handleDecision(p.id, "REJECTED")}
                              disabled={submitting}
                              className="flex-1 py-2 sm:py-2.5 bg-red-600 text-white rounded-lg flex items-center justify-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs font-bold hover:bg-red-700 shadow-sm active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              <X size={14} className="sm:w-4 sm:h-4" />
                              <span className="hidden sm:inline">REJECT</span>
                              <span className="sm:hidden">✗</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex flex-col items-center justify-center py-16 sm:py-24 text-gray-400"
                  >
                    <SearchX
                      size={40}
                      className="sm:w-12 sm:h-12 opacity-20 mb-4"
                    />
                    <h3 className="text-base sm:text-lg font-bold">
                      No Proposals Received
                    </h3>
                    <p className="text-xs sm:text-sm italic text-center px-4">
                      New proposals will appear here once submitted by
                      communities.
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <RightPanel
            logoSrc={communityLogo}
            onDateClick={(date) => console.log("Date Selected:", date)}
            isDarkMode={isDarkMode}
            isMobileOpen={isRightPanelOpen}
            onClose={() => setIsRightPanelOpen(false)}
          />
        </div>

        {/* FLOATING BULK ACTION BAR */}
        <AnimatePresence>
          {selectedIds.length > 0 && (
            <motion.div
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 100, opacity: 0 }}
              className="fixed bottom-4 sm:bottom-6 md:bottom-10 left-1/2 -translate-x-1/2 z-[100] w-[95%] sm:w-auto px-2 sm:px-0"
            >
              <div className="bg-[#04445F] text-white px-3 sm:px-4 md:px-6 py-3 sm:py-4 rounded-xl sm:rounded-2xl shadow-2xl flex flex-col sm:flex-row items-stretch sm:items-center gap-3 sm:gap-4 md:gap-8 border border-white/10">
                {/* Selection Info */}
                <div className="flex items-center gap-2 sm:gap-3 sm:border-r border-white/20 sm:pr-4 md:pr-8">
                  <div className="bg-white/20 p-1.5 sm:p-2 rounded-lg flex-shrink-0">
                    <CheckSquare size={18} className="sm:w-5 sm:h-5" />
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold leading-tight">
                      {selectedIds.length} Selected
                    </p>
                    <p className="text-[9px] sm:text-[10px] opacity-70">
                      Bulk decisions
                    </p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2 sm:gap-3 flex-1">
                  <button
                    onClick={() => handleBulkDecision("ACCEPTED")}
                    disabled={submitting}
                    className="flex-1 sm:flex-none bg-green-500 hover:bg-green-600 px-3 sm:px-4 md:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <CheckCircle size={14} className="sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">
                      {submitting ? 'APPROVING...' : 'APPROVE ALL'}
                    </span>
                    <span className="sm:hidden">
                      {submitting ? '...' : 'APPROVE'}
                    </span>
                  </button>
                  <button
                    onClick={() => handleBulkDecision("REJECTED")}
                    disabled={submitting}
                    className="flex-1 sm:flex-none bg-red-500 hover:bg-red-600 px-3 sm:px-4 md:px-6 py-2 sm:py-2.5 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold flex items-center justify-center gap-1.5 sm:gap-2 transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <XCircle size={14} className="sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">
                      {submitting ? 'REJECTING...' : 'REJECT ALL'}
                    </span>
                    <span className="sm:hidden">
                      {submitting ? '...' : 'REJECT'}
                    </span>
                  </button>
                </div>

                {/* Close Button */}
                <button
                  onClick={() => setSelectedIds([])}
                  className="absolute top-2 right-2 sm:relative sm:top-auto sm:right-auto p-1.5 sm:p-2 hover:bg-white/10 rounded-lg transition-colors"
                  aria-label="Clear selection"
                >
                  <X size={18} className="sm:w-5 sm:h-5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <LinkaraAIWidget/>
    </div>
  );
};

export default SponsorProposalRepository;