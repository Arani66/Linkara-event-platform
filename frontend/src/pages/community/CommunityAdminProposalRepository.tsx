import React, { useState, useRef, useEffect, useMemo } from "react";
import CommunitySidebar from "../../components/community/CommunitySidebar";
import CommunityTopBar from "../../components/community/CommunityTopbar";
import RightPanel from "../../components/RightPanel";
import {
  MoreVertical,
  FileText,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  FileUp,
  SearchX,
  FileBarChart,
  CircleUser,
} from "lucide-react";
import communityLogo from "../../assets/IEEE-Logo.png";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../App";
import "../../index.css";

/* ---------- Types ---------- */
type ProposalStatus = "DRAFT" | "SENT";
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

type JoinRequest = {
  id: number;
  name: string;
  email: string;
};

const sponsorList = [
  { id: 1, name: "GreenLife Corp" },
  { id: 2, name: "Eco Foundation" },
  { id: 3, name: "Tech Innovators" },
];

const CommunityAdminProposalRepository: React.FC = () => {
  const { isDarkMode } = useTheme();

  // COLOR SYNC
  const middlePanelBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";

  /* ---------- State ---------- */
  const [searchText, setSearchText] = useState("");
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [showCreateProposalForm, setShowCreateProposalForm] = useState(false);
  const [activeEventMenu, setActiveEventMenu] = useState<number | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const [editingProposalId, setEditingProposalId] = useState<number | null>(
    null,
  );
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Member count state - starts with initial count
  const [memberCount, setMemberCount] = useState(0);

  // Filters
  const [decisionFilter, setDecisionFilter] = useState<SponsorDecision | "ALL">(
    "ALL",
  );
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | "ALL">(
    "ALL",
  );

  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);

  // Join Requests State
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([
    { id: 1, name: "John Doe", email: "john.doe@example.com" },
    { id: 2, name: "Jane Smith", email: "jane.smith@example.com" },
    { id: 3, name: "Mike Johnson", email: "mike.j@example.com" },
  ]);

  const [newProposal, setNewProposal] = useState<Partial<Proposal>>({
    event: "",
    category: "",
    budget: 0,
    sponsorDecision: "PENDING",
  });

  const createRef = useRef<HTMLDivElement>(null);

  /* ---------- Handlers ---------- */
  
  // Join Request Handlers
  const handleAcceptRequest = (id: number) => {
    console.log("✅ Accepted user:", id);
    
    // TODO: API call to accept user into community
    // Example: await api.acceptJoinRequest(id);
    
    // Increment member count when accepting
    setMemberCount(prev => prev + 1);
    
    // Remove from join requests list
    setJoinRequests(prev => prev.filter(req => req.id !== id));
    
    console.log("✅ Member count updated and request removed");
  };

  const handleRejectRequest = (id: number) => {
    console.log("❌ Rejected user:", id);
    
    // TODO: API call to reject user request
    // Example: await api.rejectJoinRequest(id);
    
    // Remove from join requests list (member count stays the same)
    setJoinRequests(prev => prev.filter(req => req.id !== id));
    
    console.log("❌ Request removed");
  };

  /* ---------- Logic ---------- */
  const stats = useMemo(() => {
    return {
      total: proposals.length,
      pending: proposals.filter((p) => p.sponsorDecision === "PENDING").length,
      accepted: proposals.filter((p) => p.sponsorDecision === "ACCEPTED")
        .length,
      rejected: proposals.filter((p) => p.sponsorDecision === "REJECTED")
        .length,
    };
  }, [proposals]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (createRef.current && !createRef.current.contains(e.target as Node)) {
        closeForm();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleViewPDF = (p: Proposal) => {
    if (!p.pdfFile) return;
    const fileURL =
      p.pdfFile instanceof File ? URL.createObjectURL(p.pdfFile) : p.pdfFile;
    window.open(fileURL, "_blank");
  };

  const filteredProposals = proposals.filter((p) => {
    const matchesSearch = p.event
      .toLowerCase()
      .includes(searchText.toLowerCase());
    const matchesDecision =
      decisionFilter === "ALL" || p.sponsorDecision === decisionFilter;
    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    return matchesSearch && matchesDecision && matchesStatus;
  });

  const saveProposal = (status: "DRAFT" | "SENT") => {
    if (!newProposal.event) return alert("Event name required");
    if (editingProposalId) {
      setProposals((prev) =>
        prev.map((p) =>
          p.id === editingProposalId
            ? ({
                ...p,
                ...newProposal,
                status,
                lastEdited: new Date().toLocaleDateString(),
              } as Proposal)
            : p,
        ),
      );
    } else {
      setProposals((prev) => [
        {
          id: Date.now(),
          event: newProposal.event!,
          category: newProposal.category!,
          budget: newProposal.budget!,
          sponsor: status === "SENT" ? newProposal.sponsor : undefined,
          deadline: newProposal.deadline,
          status,
          sponsorDecision: "PENDING",
          lastEdited: new Date().toLocaleDateString(),
          pdfFile: newProposal.pdfFile,
        },
        ...prev,
      ]);
    }
    closeForm();
  };

  const closeForm = () => {
    setShowCreateProposalForm(false);
    setEditingProposalId(null);
    setShowAISuggestions(false);
    setActiveEventMenu(null);
    setNewProposal({
      event: "",
      category: "",
      budget: 0,
      sponsorDecision: "PENDING",
      pdfFile: undefined,
    });
  };

  const renderDecisionLabel = (decision: SponsorDecision) => {
    switch (decision) {
      case "ACCEPTED":
        return (
          <span className="flex items-center gap-1 text-green-600 text-xs font-bold uppercase">
            <CheckCircle size={14} /> Accepted
          </span>
        );
      case "REJECTED":
        return (
          <span className="flex items-center gap-1 text-red-600 text-xs font-bold uppercase">
            <XCircle size={14} /> Rejected
          </span>
        );
      default:
        return (
          <span className="flex items-center gap-1 text-amber-500 text-xs font-bold uppercase">
            <Clock size={14} /> Pending
          </span>
        );
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <CommunitySidebar
        isMobileOpen={isSidebarOpen}
        onMobileClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <CommunityTopBar
          searchText={searchText}
          setSearchText={setSearchText}
          showCreateButton
          onCreateClick={() => setShowCreateProposalForm(true)}
          notifications={joinRequests}
          onAccept={handleAcceptRequest}
          onReject={handleRejectRequest}
          setIsRightPanelOpen={setIsRightPanelOpen}
          isSidebarOpen={isSidebarOpen}
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        <div className="flex flex-1 overflow-hidden">
          <div
            className={`flex-1 p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6 overflow-y-auto scrollbar-none ${middlePanelBg}`}
          >
            {/* STATS SUMMARY SECTION */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
              {[
                {
                  label: "Members",
                  value: memberCount,
                  icon: CircleUser,
                  color: "text-purple-600",
                  bg: "bg-purple-50",
                },
                {
                  label: "Total",
                  value: stats.total,
                  icon: FileBarChart,
                  color: "text-blue-600",
                  bg: "bg-blue-50",
                },
                {
                  label: "Pending",
                  value: stats.pending,
                  icon: Clock,
                  color: "text-amber-600",
                  bg: "bg-amber-50",
                },
                {
                  label: "Accepted",
                  value: stats.accepted,
                  icon: CheckCircle,
                  color: "text-green-600",
                  bg: "bg-green-50",
                },
                {
                  label: "Rejected",
                  value: stats.rejected,
                  icon: XCircle,
                  color: "text-red-600",
                  bg: "bg-red-50",
                },
              ].map((item) => (
                <div
                  key={item.label}
                  className={`${cardBg} p-3 md:p-4 rounded-xl shadow-sm border flex items-center gap-3 md:gap-4 ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}
                >
                  <div
                    className={`p-2 md:p-3 rounded-lg ${item.bg} ${item.color}`}
                  >
                    <item.icon size={18} className="md:w-5 md:h-5" />
                  </div>
                  <div>
                    <p className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                      {item.label}
                    </p>
                    <p
                      className={`text-lg md:text-xl font-black leading-none ${isDarkMode ? "text-white" : "text-gray-800"}`}
                    >
                      {item.value}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* DUAL FILTERS */}
            <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-3 md:gap-4 overflow-x-auto">
              <div
                className={`flex items-center gap-2 p-1.5 rounded-xl shadow-sm border w-full sm:w-auto ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
              >
                {(["ALL", "DRAFT", "SENT"] as const).map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`flex-1 sm:flex-initial px-3 md:px-5 py-2 rounded-lg text-[10px] md:text-xs font-bold transition-all ${statusFilter === status ? "bg-[#04445F] text-white shadow-md" : `${isDarkMode ? "text-gray-400 hover:bg-gray-800" : "text-gray-500 hover:bg-gray-100"}`}`}
                  >
                    {status === "SENT" ? "SUBMITTED" : status}
                  </button>
                ))}
              </div>
              <div
                className={`flex items-center gap-2 p-1.5 rounded-xl shadow-sm border w-full sm:w-auto ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
              >
                {(["ALL", "PENDING", "ACCEPTED", "REJECTED"] as const).map(
                  (status) => (
                    <button
                      key={status}
                      onClick={() => setDecisionFilter(status)}
                      className={`flex-1 sm:flex-initial px-2 md:px-4 py-2 rounded-lg text-[10px] md:text-xs font-bold transition-all ${decisionFilter === status ? "bg-[#04445F] text-white shadow-md" : `${isDarkMode ? "text-gray-400 hover:bg-gray-800" : "text-gray-500 hover:bg-gray-100"}`}`}
                    >
                      {status}
                    </button>
                  ),
                )}
              </div>
            </div>

            {/* CREATE/EDIT FORM */}
            <AnimatePresence>
              {showCreateProposalForm && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  ref={createRef}
                  className={`rounded-xl shadow-lg border overflow-hidden ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
                >
                  <div
                    className={`px-4 md:px-6 py-3 md:py-4 border-b flex justify-between items-center ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}
                  >
                    <h2
                      className={`text-lg md:text-xl font-semibold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}
                    >
                      {editingProposalId ? "Edit Proposal" : "Create Proposal"}
                    </h2>
                    <button
                      onClick={closeForm}
                      className={`${isDarkMode ? "text-gray-400 hover:text-gray-200" : "text-gray-500 hover:text-gray-700"} font-bold text-xl`}
                    >
                      ✕
                    </button>
                  </div>

                  <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div className="space-y-3 md:space-y-4">
                      <input
                        placeholder="Event name"
                        value={newProposal.event || ""}
                        onChange={(e) =>
                          setNewProposal({
                            ...newProposal,
                            event: e.target.value,
                          })
                        }
                        className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"}`}
                      />
                      <input
                        placeholder="Category"
                        value={newProposal.category || ""}
                        onChange={(e) =>
                          setNewProposal({
                            ...newProposal,
                            category: e.target.value,
                          })
                        }
                        className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"}`}
                      />
                      <input
                        type="number"
                        placeholder="Budget"
                        value={newProposal.budget || ""}
                        onChange={(e) =>
                          setNewProposal({
                            ...newProposal,
                            budget: Number(e.target.value),
                          })
                        }
                        className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"}`}
                      />
                      <input
                        type="date"
                        value={newProposal.deadline || ""}
                        onChange={(e) =>
                          setNewProposal({
                            ...newProposal,
                            deadline: e.target.value,
                          })
                        }
                        className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"}`}
                      />
                      <div
                        className={`p-4 border-2 border-dashed rounded-lg text-center ${isDarkMode ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-gray-50"}`}
                      >
                        <label className="cursor-pointer">
                          <FileUp
                            className={`mx-auto mb-1 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}
                            size={20}
                          />
                          <span
                            className={`text-xs font-medium block truncate ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}
                          >
                            {newProposal.pdfFile
                              ? (newProposal.pdfFile as File).name
                              : "Upload Proposal PDF"}
                          </span>
                          <input
                            type="file"
                            accept="application/pdf"
                            className="hidden"
                            onChange={(e) =>
                              setNewProposal({
                                ...newProposal,
                                pdfFile: e.target.files?.[0],
                              })
                            }
                          />
                        </label>
                      </div>
                    </div>

                    <div className="space-y-3 md:space-y-4">
                      <button
                        onClick={() => {
                          setAiSuggestions(
                            sponsorList.map((s) => ({
                              ...s,
                              score: Math.floor(Math.random() * 30 + 70),
                            })),
                          );
                          setShowAISuggestions(true);
                        }}
                        className="w-full bg-green-600 text-white py-2 rounded-lg font-bold text-sm hover:bg-green-700 transition-colors"
                      >
                        AI Match Sponsors
                      </button>
                      {showAISuggestions && (
                        <div
                          className={`border rounded-lg p-2 space-y-2 max-h-40 overflow-y-auto ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}
                        >
                          {aiSuggestions.map((s) => (
                            <div
                              key={s.id}
                              className={`flex justify-between items-center p-2 rounded border ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
                            >
                              <span
                                className={`text-xs font-bold ${isDarkMode ? "text-white" : "text-gray-800"}`}
                              >
                                {s.name} ({s.score}%)
                              </span>
                              <button
                                onClick={() =>
                                  setNewProposal({
                                    ...newProposal,
                                    sponsor: s.name,
                                  })
                                }
                                className="text-[10px] bg-blue-600 text-white px-2 py-1 rounded hover:bg-blue-700"
                              >
                                Select
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                      <select
                        value={newProposal.sponsor || ""}
                        onChange={(e) =>
                          setNewProposal({
                            ...newProposal,
                            sponsor: e.target.value,
                          })
                        }
                        className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border-gray-300 text-gray-800"}`}
                      >
                        <option value="">Manual Sponsor</option>
                        {sponsorList.map((s) => (
                          <option key={s.id} value={s.name}>
                            {s.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div
                    className={`px-4 md:px-6 py-3 md:py-4 border-t flex justify-end gap-3 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}
                  >
                    <button
                      onClick={() => saveProposal("DRAFT")}
                      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${isDarkMode ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-300 hover:bg-gray-400 text-gray-800"}`}
                    >
                      Save Draft
                    </button>
                    <button
                      onClick={() => saveProposal("SENT")}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
                    >
                      Send Proposal
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* PROPOSAL CARDS LIST */}
            <div className="space-y-3 md:space-y-4 pb-10">
              <AnimatePresence>
                {filteredProposals.length > 0 ? (
                  filteredProposals.map((p, i) => (
                    <motion.div
                      key={p.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      transition={{ delay: i * 0.05 }}
                      layout
                      className={`relative rounded-xl border p-4 md:p-5 shadow-sm hover:shadow-md transition-all ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex gap-3 md:gap-4">
                          <div
                            className={`p-2 md:p-3 rounded-lg ${isDarkMode ? "bg-blue-900/30" : "bg-blue-50"}`}
                          >
                            <FileText
                              className={`${isDarkMode ? "text-blue-400" : "text-[#04445F]"} w-5 h-5 md:w-6 md:h-6`}
                            />
                          </div>
                          <div>
                            <h3
                              className={`font-bold text-sm md:text-base leading-tight ${isDarkMode ? "text-white" : "text-gray-900"}`}
                            >
                              {p.event}
                            </h3>
                            <p
                              className={`text-[10px] md:text-xs mt-1 uppercase font-bold tracking-tight ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}
                            >
                              {p.category} •{" "}
                              <span
                                className={
                                  isDarkMode
                                    ? "text-blue-400"
                                    : "text-[#04445F]"
                                }
                              >
                                LKR {p.budget.toLocaleString()}
                              </span>
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 md:gap-3">
                          <span
                            className={`px-2 md:px-3 py-1 rounded-full text-[9px] md:text-[10px] font-black uppercase ${p.status === "DRAFT" ? (isDarkMode ? "bg-gray-800 text-gray-400" : "bg-gray-100 text-gray-500") : isDarkMode ? "bg-blue-900/30 text-blue-400" : "bg-blue-100 text-blue-700"}`}
                          >
                            {p.status === "SENT" ? "SUBMITTED" : "DRAFT"}
                          </span>
                          <button
                            onClick={() =>
                              setActiveEventMenu(
                                activeEventMenu === p.id ? null : p.id,
                              )
                            }
                            className={`p-1 rounded-full ${isDarkMode ? "hover:bg-gray-800" : "hover:bg-gray-100 text-black"}`}
                          >
                            <MoreVertical
                              size={16}
                              className="md:w-[18px] md:h-[18px]"
                            />
                          </button>
                          {activeEventMenu === p.id && (
                            <div
                              className={`absolute right-5 mt-24 w-36 rounded-lg shadow-xl z-50 py-1 ${isDarkMode ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-200"}`}
                            >
                              <button
                                onClick={() => {
                                  setNewProposal(p);
                                  setEditingProposalId(p.id);
                                  setShowCreateProposalForm(true);
                                }}
                                className={`w-full px-4 py-2 text-left text-xs ${isDarkMode ? "hover:bg-gray-700 text-gray-200" : "hover:bg-gray-50 text-gray-800"}`}
                              >
                                Edit
                              </button>
                              <button
                                onClick={() =>
                                  setProposals(
                                    proposals.filter((pr) => pr.id !== p.id),
                                  )
                                }
                                className={`w-full px-4 py-2 text-left text-xs text-red-600 ${isDarkMode ? "hover:bg-red-900/20" : "hover:bg-red-50"}`}
                              >
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div
                        className={`mt-3 md:mt-4 grid grid-cols-2 gap-3 md:gap-4 text-[10px] md:text-[11px] p-2 md:p-3 rounded-lg border ${isDarkMode ? "bg-gray-800 border-gray-700 text-gray-400" : "bg-gray-50 border-gray-200 text-gray-600"}`}
                      >
                        <div>
                          <span className="font-bold uppercase">Sponsor:</span>{" "}
                          {p.sponsor || "TBD"}
                        </div>
                        <div className="text-right uppercase">
                          <span className="font-bold uppercase tracking-tighter">
                            {p.status === "DRAFT"
                              ? "Last Edited:"
                              : "Deadline:"}
                          </span>{" "}
                          {p.status === "DRAFT"
                            ? p.lastEdited
                            : p.deadline || "N/A"}
                        </div>
                      </div>
                      <div
                        className={`mt-3 md:mt-4 pt-3 md:pt-4 border-t flex items-center justify-between ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}
                      >
                        <button
                          onClick={() => handleViewPDF(p)}
                          disabled={!p.pdfFile}
                          className={`flex items-center gap-1 md:gap-2 text-[10px] md:text-xs font-bold transition-all ${p.pdfFile ? (isDarkMode ? "text-blue-400 hover:underline" : "text-[#04445F] hover:underline") : "text-gray-300 cursor-not-allowed"}`}
                        >
                          <Eye size={14} className="md:w-4 md:h-4" />{" "}
                          {p.pdfFile ? "VIEW PDF" : "NO PDF ATTACHED"}
                        </button>
                        <div className="text-right uppercase">
                          <p
                            className={`text-[8px] md:text-[9px] font-black mb-1 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}
                          >
                            Sponsor Decision
                          </p>
                          {renderDecisionLabel(p.sponsorDecision)}
                        </div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div
                    className={`flex flex-col items-center justify-center py-16 md:py-24 ${isDarkMode ? "text-gray-600" : "text-gray-300"}`}
                  >
                    <SearchX
                      size={40}
                      className="md:w-12 md:h-12 mb-2 opacity-20"
                    />
                    <p className="text-xs md:text-sm font-medium italic">
                      No proposals found under this filter.
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          <RightPanel
            logoSrc={communityLogo}
            onDateClick={(date) => console.log("Event date selected:", date)}
            isDarkMode={isDarkMode}
            isMobileOpen={isRightPanelOpen}
            onClose={() => setIsRightPanelOpen(false)}
            calendarType="admin"
          />
        </div>
      </div>
    </div>
  );
};

export default CommunityAdminProposalRepository;