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
} from "lucide-react";
import communityLogo from "../../assets/IEEE-Logo.png";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../App";
import "../../index.css";
import { proposalAPI } from "../../api/proposal.api";
import { joinRequestAPI } from "../../api/joinRequest.api";
import { sponsorAPI } from "../../api/sponsor.api";
import { useNavigate, useLocation } from "react-router-dom";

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

type Sponsor = {
  id: number;
  name: string;
};

const CommunityAdminProposalRepository: React.FC = () => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const middlePanelBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";

  /* ---------- State ---------- */
  const [searchText, setSearchText] = useState("");
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [showCreateProposalForm, setShowCreateProposalForm] = useState(false);
  const [activeEventMenu, setActiveEventMenu] = useState<number | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<any[]>([]);
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const [editingProposalId, setEditingProposalId] = useState<number | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [decisionFilter, setDecisionFilter] = useState<SponsorDecision | "ALL">("ALL");
  const [statusFilter, setStatusFilter] = useState<ProposalStatus | "ALL">("ALL");
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [sponsorList, setSponsorList] = useState<Sponsor[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [newProposal, setNewProposal] = useState<Partial<Proposal>>({
    event: "",
    category: "",
    budget: 0,
    sponsorDecision: "PENDING",
  });

  const createRef = useRef<HTMLDivElement>(null);

  /* ---------- Routing Sync Logic ---------- */
  useEffect(() => {
    if (location.pathname.endsWith("/create-proposal")) {
      setShowCreateProposalForm(true);
    } else {
      setShowCreateProposalForm(false);
    }
  }, [location.pathname]);

  const handleSetShowForm = (show: boolean) => {
    setShowCreateProposalForm(show);
    if (show) {
      navigate("/communityadmin/proposal/create-proposal");
    } else {
      navigate("/communityadmin/proposal");
    }
  };

  /* ---------- API INTEGRATION ---------- */
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");
        const proposalsData = await proposalAPI.getAll({ status: 'ALL' });
        
        const transformedProposals = proposalsData.map((p: any) => ({
          id: p.id,
          event: p.event_name,
          category: p.category || '',
          budget: p.budget,
          sponsor: p.sponsor_name,
          status: p.status.toUpperCase() as ProposalStatus,
          sponsorDecision: p.sponsor_decision.toUpperCase() as SponsorDecision,
          deadline: p.deadline,
          lastEdited: new Date(p.last_edited || p.created_at).toLocaleDateString(),
          pdfFile: p.pdf_file_url,
        }));

        setProposals(transformedProposals);
        const requests = await joinRequestAPI.getAll();
        setJoinRequests(requests);

        const sponsors = await sponsorAPI.getAll();
        const transformedSponsors = sponsors.map((s: any) => ({
          id: s.id,
          name: s.company_name || s.name,
        }));
        setSponsorList(transformedSponsors);

      } catch (err: any) {
        console.error('Failed to fetch data:', err);
        setError(err.error || 'Failed to load proposals');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  /* ---------- Handlers ---------- */
  const handleAcceptRequest = async (id: number) => {
    try {
      await joinRequestAPI.accept(id);
      setJoinRequests(prev => prev.filter(req => req.id !== id));
    } catch (err: any) {
      console.error('Failed to accept request:', err);
    }
  };

  const handleRejectRequest = async (id: number) => {
    try {
      await joinRequestAPI.reject(id);
      setJoinRequests(prev => prev.filter(req => req.id !== id));
    } catch (err: any) {
      console.error('Failed to reject request:', err);
    }
  };

  const stats = useMemo(() => {
    return {
      total: proposals.length,
      pending: proposals.filter((p) => p.sponsorDecision === "PENDING").length,
      accepted: proposals.filter((p) => p.sponsorDecision === "ACCEPTED").length,
      rejected: proposals.filter((p) => p.sponsorDecision === "REJECTED").length,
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
    const fileURL = p.pdfFile instanceof File ? URL.createObjectURL(p.pdfFile) : p.pdfFile;
    window.open(fileURL, "_blank");
  };

  const filteredProposals = proposals.filter((p) => {
    const matchesSearch = p.event.toLowerCase().includes(searchText.toLowerCase());
    const matchesDecision = decisionFilter === "ALL" || p.sponsorDecision === decisionFilter;
    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;
    return matchesSearch && matchesDecision && matchesStatus;
  });

  const saveProposal = async (status: "DRAFT" | "SENT") => {
    if (!newProposal.event || !newProposal.category || !newProposal.budget) {
      alert("Event name, category, and budget are required");
      return;
    }

    try {
      setSubmitting(true);
      const formData = new FormData();
      formData.append('event_name', newProposal.event);
      formData.append('category', newProposal.category || '');
      formData.append('budget', String(newProposal.budget || 0));
      formData.append('status', status.toLowerCase());
      
      if (newProposal.deadline) formData.append('deadline', newProposal.deadline);
      if (newProposal.sponsor && status === 'SENT') {
        const selectedSponsor = sponsorList.find(s => s.name === newProposal.sponsor);
        if (selectedSponsor) formData.append('sponsor_id', String(selectedSponsor.id));
      }
      if (newProposal.pdfFile instanceof File) formData.append('pdf', newProposal.pdfFile);

      if (editingProposalId) {
        const updated = await proposalAPI.update(editingProposalId, formData);
        setProposals(prev => prev.map(p => p.id === editingProposalId ? {
          ...p,
          event: updated.event_name,
          category: updated.category,
          budget: updated.budget,
          status: updated.status.toUpperCase() as ProposalStatus,
          sponsorDecision: updated.sponsor_decision.toUpperCase() as SponsorDecision,
          pdfFile: updated.pdf_file_url
        } : p));
      } else {
        const created = await proposalAPI.create(formData);
        setProposals(prev => [{
          id: created.id,
          event: created.event_name,
          category: created.category,
          budget: created.budget,
          sponsor: created.sponsor_name,
          status: created.status.toUpperCase() as ProposalStatus,
          sponsorDecision: created.sponsor_decision.toUpperCase() as SponsorDecision,
          lastEdited: new Date().toLocaleDateString(),
          pdfFile: created.pdf_file_url
        }, ...prev]);
      }
      closeForm();
    } catch (err: any) {
      alert(err.error || 'Failed to save proposal');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Delete this proposal?')) return;
    try {
      await proposalAPI.delete(id);
      setProposals(proposals.filter((p) => p.id !== id));
      setActiveEventMenu(null);
    } catch (err: any) {
      alert(err.error || 'Failed to delete proposal');
    }
  };

  const handleAIMatch = async () => {
    if (!newProposal.event || !newProposal.category || !newProposal.budget) {
      alert('Event name, category, and budget are required for AI matching');
      return;
    }
    try {
      const suggestions = await proposalAPI.aiMatch({
        event_name: newProposal.event,
        category: newProposal.category,
        budget: newProposal.budget,
      });
      setAiSuggestions(suggestions);
      setShowAISuggestions(true);
    } catch (err: any) {
      alert(err.error || 'AI matching failed');
    }
  };

  const closeForm = () => {
    handleSetShowForm(false);
    setEditingProposalId(null);
    setShowAISuggestions(false);
    setActiveEventMenu(null);
    setNewProposal({ event: "", category: "", budget: 0, sponsorDecision: "PENDING", pdfFile: undefined });
  };

  const renderDecisionLabel = (decision: SponsorDecision) => {
    const labels = {
      ACCEPTED: { color: "text-green-600", icon: CheckCircle, text: "Accepted" },
      REJECTED: { color: "text-red-600", icon: XCircle, text: "Rejected" },
      PENDING: { color: "text-amber-500", icon: Clock, text: "Pending" },
    };
    const { color, icon: Icon, text } = labels[decision];
    return <span className={`flex items-center gap-1 ${color} text-xs font-bold uppercase`}><Icon size={14} /> {text}</span>;
  };

  if (loading) return (
    <div className="flex h-screen overflow-hidden">
      <CommunitySidebar isMobileOpen={isSidebarOpen} onMobileClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#04445F] mb-4"></div>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden">
      <CommunitySidebar isMobileOpen={isSidebarOpen} onMobileClose={() => setIsSidebarOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0">
        <CommunityTopBar 
          searchText={searchText} 
          setSearchText={setSearchText} 
          showCreateButton 
          onCreateClick={() => handleSetShowForm(true)} 
          notifications={joinRequests} 
          onAccept={handleAcceptRequest} 
          onReject={handleRejectRequest} 
          setIsRightPanelOpen={setIsRightPanelOpen} 
          isSidebarOpen={isSidebarOpen} 
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)} 
        />
        <div className="flex flex-1 overflow-hidden">
          <div className={`flex-1 p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6 overflow-y-auto scrollbar-none ${middlePanelBg}`}>
            {/* STATS SUMMARY SECTION - MEMBER COUNT REMOVED */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
              {[
                { label: "Total Proposals", value: stats.total, icon: FileBarChart, color: "text-blue-600", bg: "bg-blue-50" },
                { label: "Pending", value: stats.pending, icon: Clock, color: "text-amber-600", bg: "bg-amber-50" },
                { label: "Accepted", value: stats.accepted, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50" },
                { label: "Rejected", value: stats.rejected, icon: XCircle, color: "text-red-600", bg: "bg-red-50" },
              ].map((item) => (
                <div key={`stat-${item.label}`} className={`${cardBg} p-3 md:p-4 rounded-xl shadow-sm border flex items-center gap-3 md:gap-4 ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
                  <div className={`p-2 md:p-3 rounded-lg ${item.bg} ${item.color}`}><item.icon size={18} /></div>
                  <div>
                    <p className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest">{item.label}</p>
                    <p className={`text-lg md:text-xl font-black ${isDarkMode ? "text-white" : "text-gray-800"}`}>{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* DUAL FILTERS */}
            <div className="flex flex-col sm:flex-row flex-wrap items-start sm:items-center gap-3 md:gap-4 overflow-x-auto">
              <div className={`flex items-center gap-2 p-1.5 rounded-xl shadow-sm border ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
                {(["ALL", "DRAFT", "SENT"] as const).map((status) => (
                  <button key={`filter-stat-${status}`} onClick={() => setStatusFilter(status)} className={`px-3 md:px-5 py-2 rounded-lg text-xs font-bold transition-all ${statusFilter === status ? "bg-[#04445F] text-white" : "text-gray-500"}`}>{status === "SENT" ? "SUBMITTED" : status}</button>
                ))}
              </div>
              <div className={`flex items-center gap-2 p-1.5 rounded-xl shadow-sm border ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
                {(["ALL", "PENDING", "ACCEPTED", "REJECTED"] as const).map((status) => (
                  <button key={`filter-dec-${status}`} onClick={() => setDecisionFilter(status)} className={`px-2 md:px-4 py-2 rounded-lg text-xs font-bold transition-all ${decisionFilter === status ? "bg-[#04445F] text-white" : "text-gray-500"}`}>{status}</button>
                ))}
              </div>
            </div>

            {/* CREATE/EDIT FORM */}
            <AnimatePresence>
              {showCreateProposalForm && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} ref={createRef} className={`rounded-xl shadow-lg border overflow-hidden ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
                  <div className={`px-4 md:px-6 py-3 md:py-4 border-b flex justify-between items-center ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}>
                    <h2 className={`text-lg md:text-xl font-semibold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}>{editingProposalId ? "Edit Proposal" : "Create Proposal"}</h2>
                    <button onClick={closeForm} className="text-xl font-bold">✕</button>
                  </div>
                  <div className="p-4 md:p-6 grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                    <div className="space-y-3 md:space-y-4">
                      {/* ✅ Corrected Input Handling with Functional Updates */}
                      <input placeholder="Event name" value={newProposal.event || ""} onChange={(e) => { const val = e.target.value; setNewProposal(prev => ({ ...prev, event: val })); }} className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`} />
                      <input placeholder="Category" value={newProposal.category || ""} onChange={(e) => { const val = e.target.value; setNewProposal(prev => ({ ...prev, category: val })); }} className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`} />
                      <input type="number" placeholder="Budget" value={newProposal.budget || ""} onChange={(e) => { const val = Number(e.target.value); setNewProposal(prev => ({ ...prev, budget: val })); }} className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`} />
                      <input type="date" value={newProposal.deadline || ""} onChange={(e) => { const val = e.target.value; setNewProposal(prev => ({ ...prev, deadline: val })); }} className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`} />
                      <div className="p-4 border-2 border-dashed rounded-lg text-center">
                        <label className="cursor-pointer">
                          <FileUp className="mx-auto mb-1" size={20} />
                          <span className="text-xs truncate block">{newProposal.pdfFile ? (newProposal.pdfFile as File).name || 'PDF attached' : "Upload Proposal PDF"}</span>
                          <input type="file" accept="application/pdf" className="hidden" onChange={(e) => { const file = e.target.files?.[0]; setNewProposal(prev => ({ ...prev, pdfFile: file })); }} />
                        </label>
                      </div>
                    </div>
                    <div className="space-y-3 md:space-y-4">
                      <button onClick={handleAIMatch} disabled={submitting} className="w-full bg-green-600 text-white py-2 rounded-lg font-bold text-sm">AI Match Sponsors</button>
                      {showAISuggestions && (
                        <div className={`border rounded-lg p-2 max-h-40 overflow-y-auto ${isDarkMode ? "bg-gray-800" : "bg-gray-50"}`}>
                          {aiSuggestions.map((s) => (
                            <div key={`sug-${s.id}`} className="flex justify-between items-center p-2 rounded border mb-1">
                              <span className="text-xs font-bold">{s.name} ({s.score}%)</span>
                              <button onClick={() => setNewProposal(prev => ({ ...prev, sponsor: s.name }))} className="text-[10px] bg-blue-600 text-white px-2 py-1 rounded">Select</button>
                            </div>
                          ))}
                        </div>
                      )}
                      <select value={newProposal.sponsor || ""} onChange={(e) => { const val = e.target.value; setNewProposal(prev => ({ ...prev, sponsor: val })); }} className={`w-full border rounded-lg px-3 py-2 text-sm ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                        <option value="">Select Sponsor</option>
                        {sponsorList.map((s) => ( <option key={`sp-${s.id}`} value={s.name}>{s.name}</option> ))}
                      </select>
                    </div>
                  </div>
                  <div className={`px-4 md:px-6 py-3 md:py-4 border-t flex justify-end gap-3 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50"}`}>
                    <button onClick={() => saveProposal("DRAFT")} disabled={submitting} className="px-4 py-2 bg-gray-300 rounded-lg text-sm">{submitting ? 'Saving...' : 'Save Draft'}</button>
                    <button onClick={() => saveProposal("SENT")} disabled={submitting} className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm">{submitting ? 'Sending...' : 'Send Proposal'}</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* PROPOSAL CARDS LIST */}
            <div className="space-y-3 md:space-y-4 pb-10">
              <AnimatePresence>
                {filteredProposals.length > 0 ? (
                  filteredProposals.map((p, i) => (
                    <motion.div key={`prop-${p.id}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ delay: i * 0.05 }} layout className={`relative rounded-xl border p-4 md:p-5 shadow-sm ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
                      <div className="flex items-start justify-between">
                        <div className="flex gap-3 md:gap-4">
                          <div className={`p-2 md:p-3 rounded-lg ${isDarkMode ? "bg-blue-900/30" : "bg-blue-50"}`}><FileText className="w-6 h-6" /></div>
                          <div>
                            <h3 className="font-bold text-sm md:text-base">{p.event}</h3>
                            <p className="text-[10px] md:text-xs mt-1 uppercase font-bold">{p.category} • LKR {p.budget.toLocaleString()}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 md:gap-3">
                          <span className={`px-2 md:px-3 py-1 rounded-full text-[9px] font-black uppercase ${p.status === "DRAFT" ? "bg-gray-100 text-gray-500" : "bg-blue-100 text-blue-700"}`}>{p.status === "SENT" ? "SUBMITTED" : "DRAFT"}</span>
                          <button onClick={() => setActiveEventMenu(activeEventMenu === p.id ? null : p.id)} className="p-1"><MoreVertical size={16} /></button>
                          {activeEventMenu === p.id && (
                            <div className={`absolute right-5 mt-24 w-36 rounded-lg shadow-xl z-50 py-1 ${isDarkMode ? "bg-gray-800 border border-gray-700" : "bg-white border border-gray-200"}`}>
                              <button onClick={() => { setNewProposal({ event: p.event, category: p.category, budget: p.budget, sponsor: p.sponsor, deadline: p.deadline, pdfFile: p.pdfFile }); setEditingProposalId(p.id); handleSetShowForm(true); setActiveEventMenu(null); }} className="w-full px-4 py-2 text-left text-xs">Edit</button>
                              <button onClick={() => handleDelete(p.id)} className="w-full px-4 py-2 text-left text-xs text-red-600">Delete</button>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className={`mt-3 md:mt-4 grid grid-cols-2 gap-3 text-[10px] p-2 rounded-lg border ${isDarkMode ? "bg-gray-800 text-gray-400" : "bg-gray-50 text-gray-600"}`}>
                        <div><span className="font-bold uppercase">Sponsor:</span> {p.sponsor || "TBD"}</div>
                        <div className="text-right uppercase">{p.status === "DRAFT" ? "Last Edited:" : "Deadline:"} {p.status === "DRAFT" ? p.lastEdited : p.deadline || "N/A"}</div>
                      </div>
                      <div className="mt-3 md:mt-4 pt-3 border-t flex items-center justify-between">
                        <button onClick={() => handleViewPDF(p)} disabled={!p.pdfFile} className="flex items-center gap-1 text-[10px] font-bold"><Eye size={14} /> {p.pdfFile ? "VIEW PDF" : "NO PDF"}</button>
                        <div className="text-right uppercase">{renderDecisionLabel(p.sponsorDecision)}</div>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center py-16"><SearchX size={40} className="opacity-20 mb-2" /><p className="text-xs font-medium italic">No proposals found.</p></div>
                )}
              </AnimatePresence>
            </div>
          </div>
          <RightPanel logoSrc={communityLogo} isDarkMode={isDarkMode} isMobileOpen={isRightPanelOpen} onClose={() => setIsRightPanelOpen(false)} calendarType="admin" />
        </div>
      </div>
    </div>
  );
};

export default CommunityAdminProposalRepository;