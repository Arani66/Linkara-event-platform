import React, { useState, useRef, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";
import { MoreVertical } from "lucide-react";
import Calendar from "../components/Calendar";
import communityLogo from "../assets/IEEE-Logo.png";
import { motion, AnimatePresence } from "framer-motion";
import "../index.css"; // For scrollbar styling

/* ---------- Types ---------- */
type Proposal = {
  id: number;
  event: string;
  category: string;
  budget: number;
  sponsor?: string;
  status: "DRAFT" | "SENT";
  deadline?: string;
  lastEdited: string;
};

type Sponsor = {
  id: number;
  name: string;
  score?: number;
};

/* ---------- Mock Sponsor Data ---------- */
const sponsorList: Sponsor[] = [
  { id: 1, name: "GreenLife Corp" },
  { id: 2, name: "Eco Foundation" },
  { id: 3, name: "Tech Innovators" },
];

/* ---------- Component ---------- */
const CommunityAdminDashboard2: React.FC = () => {
  const [searchText, setSearchText] = useState("");
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [showCreateProposalForm, setShowCreateProposalForm] = useState(false);
  const [activeEventMenu, setActiveEventMenu] = useState<number | null>(null);
  const [aiSuggestions, setAiSuggestions] = useState<Sponsor[]>([]);
  const [showAISuggestions, setShowAISuggestions] = useState(false);
  const [editingProposalId, setEditingProposalId] = useState<number | null>(null);

  const [newProposal, setNewProposal] = useState<Partial<Proposal>>({
    event: "",
    category: "",
    budget: 0,
  });

  const createRef = useRef<HTMLDivElement>(null);

  /* ---------- Click outside ---------- */
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (createRef.current && !createRef.current.contains(e.target as Node)) {
        setShowCreateProposalForm(false);
        setEditingProposalId(null);
        setActiveEventMenu(null);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  /* ---------- AI Match ---------- */
  const handleAIMatch = () => {
    const suggestions = sponsorList.map((s) => ({
      ...s,
      score: Math.floor(Math.random() * 40 + 60),
    }));
    setAiSuggestions(suggestions);
    setShowAISuggestions(true);
  };

  /* ---------- Save Proposal ---------- */
  const saveProposal = (status: "DRAFT" | "SENT") => {
    if (!newProposal.event) return alert("Event name required");

    if (editingProposalId) {
      setProposals((prev) =>
        prev.map((p) =>
          p.id === editingProposalId
            ? {
                ...p,
                ...newProposal,
                status,
                lastEdited: new Date().toLocaleDateString(),
              }
            : p
        )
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
          lastEdited: new Date().toLocaleDateString(),
        },
        ...prev,
      ]);
    }

    setShowCreateProposalForm(false);
    setEditingProposalId(null);
    setNewProposal({ event: "", category: "", budget: 0 });
    setShowAISuggestions(false);
  };

  const deleteProposal = (id: number) =>
    setProposals((prev) => prev.filter((p) => p.id !== id));

  /* ---------- Framer Motion Variants ---------- */
  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 20 },
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col">
        <TopBar
          searchText={searchText}
          setSearchText={setSearchText}
          showCreateButton
          onCreateClick={() => setShowCreateProposalForm(true)}
        />

        <div className="flex flex-1 overflow-hidden">
          {/* CENTER PANEL */}
          <div className="flex-1 p-6 space-y-6 overflow-y-auto scrollbar-none">
            {/* ---------- FORM ---------- */}
            {showCreateProposalForm && (
              <div
                ref={createRef}
                className="bg-white rounded-xl shadow-lg max-w-5xl mx-auto border"
              >
                <div className="px-6 py-4 border-b flex justify-between items-center">
                  <h2 className="text-xl font-semibold">
                    {editingProposalId ? "Edit Proposal" : "Create Proposal"}
                  </h2>
                  <button
                    onClick={() => setShowCreateProposalForm(false)}
                    className="text-gray-500 hover:text-gray-700 font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <input
                      placeholder="Event name"
                      value={newProposal.event || ""}
                      onChange={(e) =>
                        setNewProposal({ ...newProposal, event: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2"
                    />
                    <input
                      placeholder="Category"
                      value={newProposal.category || ""}
                      onChange={(e) =>
                        setNewProposal({ ...newProposal, category: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2"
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
                      className="w-full border rounded-lg px-3 py-2"
                    />
                    <input
                      type="date"
                      value={newProposal.deadline || ""}
                      onChange={(e) =>
                        setNewProposal({ ...newProposal, deadline: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2"
                    />
                    <input type="file" />
                  </div>

                  <div className="space-y-4">
                    <button
                      onClick={handleAIMatch}
                      className="w-full bg-green-600 text-white py-2 rounded-lg"
                    >
                      AI Match Sponsors
                    </button>

                    {showAISuggestions && (
                      <div className="space-y-2 max-h-64 overflow-y-auto">
                        {aiSuggestions.map((s) => (
                          <div
                            key={s.id}
                            className="flex justify-between items-center border p-2 rounded hover:bg-gray-50"
                          >
                            <div className="flex-1">
                              <p className="font-medium">{s.name}</p>
                              <div className="w-full h-2 bg-gray-200 rounded mt-1">
                                <div
                                  className="h-2 bg-green-500 rounded"
                                  style={{ width: `${s.score}%` }}
                                />
                              </div>
                            </div>
                            <button
                              onClick={() =>
                                setNewProposal({ ...newProposal, sponsor: s.name })
                              }
                              className="text-xs bg-blue-600 text-white px-3 py-1 rounded"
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
                        setNewProposal({ ...newProposal, sponsor: e.target.value })
                      }
                      className="w-full border rounded-lg px-3 py-2"
                    >
                      <option value="">Manual Sponsor</option>
                      {sponsorList.map((s) => (
                        <option key={s.id}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="px-6 py-4 border-t flex justify-end gap-3">
                  <button
                    onClick={() => saveProposal("DRAFT")}
                    className="bg-gray-300 px-4 py-2 rounded-lg hover:bg-gray-400"
                  >
                    Save Draft
                  </button>
                  <button
                    onClick={() => saveProposal("SENT")}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                  >
                    Send Proposal
                  </button>
                </div>
              </div>
            )}

            {/* ---------- PROPOSAL CARDS WITH SCROLL ANIMATION ---------- */}
            <AnimatePresence>
              {proposals
                .filter((p) =>
                  p.event.toLowerCase().includes(searchText.toLowerCase())
                )
                .map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: false, amount: 0.2 }}
                    exit={{ opacity: 0, y: 20 }}
                    transition={{ duration: 0.4, delay: i * 0.05 }}
                    layout
                    className="relative rounded-xl border bg-white p-5 shadow-sm hover:shadow-md"
                  >
                    {/* Top Row */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <h3 className="text-lg font-semibold text-gray-900">
                          {p.event}
                        </h3>
                        <div className="flex items-center gap-2 text-sm text-gray-500">
                          <span className="capitalize">{p.category}</span>
                          <span>•</span>
                          <span>LKR {p.budget?.toLocaleString()}</span>
                        </div>
                      </div>

                      {/* Menu */}
                      <div className="relative">
                        <button
                          onClick={() =>
                            setActiveEventMenu(
                              activeEventMenu === p.id ? null : p.id
                            )
                          }
                          className="rounded-md p-1 hover:bg-gray-100"
                        >
                          <MoreVertical size={18} />
                        </button>

                        {activeEventMenu === p.id && (
                          <div className="absolute right-0 mt-2 w-44 rounded-lg border bg-white shadow-lg z-50">
                            <button
                              onClick={() => {
                                setNewProposal(p);
                                setEditingProposalId(p.id);
                                setShowCreateProposalForm(true);
                              }}
                              className="w-full px-4 py-2 text-left hover:bg-gray-100"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => deleteProposal(p.id)}
                              className="w-full px-4 py-2 text-left text-red-500 hover:bg-gray-100"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Middle Info */}
                    <div className="mt-4 flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <span>
                        <strong>Sponsor:</strong> {p.sponsor || "Not selected"}
                      </span>

                      <span>
                        <strong>
                          {p.status === "DRAFT" ? "Last Edited:" : "Deadline:"}
                        </strong>{" "}
                        {p.status === "DRAFT"
                          ? p.lastEdited
                          : p.deadline || "N/A"}
                      </span>
                    </div>

                    {/* Status Badge */}
                    <div className="absolute top-5 right-5">
                      {p.status === "DRAFT" ? (
                        <span className="rounded-full bg-gray-200 px-3 py-1 text-xs font-medium text-gray-700">
                          Draft
                        </span>
                      ) : (
                        <span className="rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
                          Sent
                        </span>
                      )}
                    </div>
                  </motion.div>
                ))}
            </AnimatePresence>
          </div>

          {/* RIGHT PANEL */}
          <div className="w-80 border-l bg-white p-4">
            <img src={communityLogo} className="mx-auto h-28" />
            <Calendar onDateClick={() => {}} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityAdminDashboard2;
