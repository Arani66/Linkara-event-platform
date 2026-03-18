import React, { useState, useEffect, useMemo } from "react";
import CommunitySidebar from "../../components/community/CommunitySidebar";
import CommunityTopbar from "../../components/community/CommunityTopbar";
import SponOppCard, { SponsorshipProps } from "../../components/sponsor/SponOppCard";
import { useTheme } from "../../App";
import Footer from "../../components/Footer";
import { Filter as FilterIcon } from "lucide-react";
import { sponsorshipAPI } from "../../api/sponsorships.api";
import ViewProposalModal from "../../components/sponsor/SponsorViewProposalModal";
import CommunityRightPanel from "../../components/community/CommunityRightPanel";
import CreateSponsorEvent from "../CreateSponsorEvent";
import { meetingAPI, Meeting } from "../../api/meeting.api";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";

// ✅ Convert UTC date string to Colombo local date "YYYY-MM-DD"
const toColomboDate = (dateStr: string): string => {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
};

const CommunityAdminSponsorship: React.FC = () => {
  const { isDarkMode } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [sponsorships, setSponsorships] = useState<SponsorshipProps[]>([]);
  const [selectedOpportunity, setSelectedOpportunity] = useState<SponsorshipProps | null>(null);
  const [filterCategory, setFilterCategory] = useState("");
  const [editingSponsorship, setEditingSponsorship] = useState<SponsorshipProps | null>(null);
  const [currentPage, setCurrentPage] = useState(1);

  // ✅ Meeting state
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [selectedDateMeetings, setSelectedDateMeetings] = useState<Meeting[]>([]);
  const [showMeetingModal, setShowMeetingModal] = useState(false);

  const cardsPerPage = 6;

  const categoryOptions = useMemo(() => {
    return [...new Set(sponsorships.map((s) => s.category).filter(Boolean))].sort();
  }, [sponsorships]);

  const filteredSponsorships = useMemo(() => {
    return sponsorships.filter((spon) => {
      const matchesSearch = searchText === "" || spon.title.toLowerCase().includes(searchText.toLowerCase());
      const matchesCategory = filterCategory === "" || spon.category === filterCategory;
      return matchesSearch && matchesCategory;
    });
  }, [sponsorships, searchText, filterCategory]);

  const fetchSponsorships = async () => {
    try {
      const response = await sponsorshipAPI.getAll();
      if (Array.isArray(response)) {
        setSponsorships(response);
      } else if (response && response.data) {
        setSponsorships(response.data);
      }
    } catch (error) {
      console.error("Failed to fetch sponsorships:", error);
    }
  };

  useEffect(() => {
    fetchSponsorships();
  }, []);

  // ✅ Fetch meetings
  useEffect(() => {
    const fetchMeetings = async () => {
      try {
        const res = await meetingAPI.getBooked();
        const data: Meeting[] = Array.isArray(res) ? res : (res?.data || []);
        setMeetings(data);
      } catch (err) {
        console.error("Failed to fetch meetings:", err);
      }
    };
    fetchMeetings();

    window.addEventListener("meetingBooked", fetchMeetings);
    return () => window.removeEventListener("meetingBooked", fetchMeetings);
  }, []);

  // ✅ Convert meetings to calendar events
  const calendarEvents = useMemo(() =>
    meetings.map(m => ({
      id: m.id,
      eventDate: toColomboDate(m.meeting_date),
      title: m.title || "Sponsorship Meeting",
      is_own_event: true,
    }))
  , [meetings]);

  // ✅ Handle calendar date click
  const handleDateClick = (date: Date) => {
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    const dayMeetings = meetings.filter(m => toColomboDate(m.meeting_date) === dateStr);
    if (dayMeetings.length > 0) {
      setSelectedDateMeetings(dayMeetings);
      setShowMeetingModal(true);
    }
  };

  const handleEdit = (id: number) => {
    const target = sponsorships.find((s) => s.id === id);
    if (target) {
      setEditingSponsorship(target);
      setIsCreateModalOpen(true);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await sponsorshipAPI.delete(id);
      setSponsorships((prev) => prev.filter((event) => event.id !== id));
    } catch (error) {
      console.error("Error deleting event:", error);
      alert("Failed to delete the sponsorship. Please try again.");
    }
  };

  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  const currentCards = filteredSponsorships.slice(indexOfFirstCard, indexOfLastCard);
  const totalPages = Math.ceil(filteredSponsorships.length / cardsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, filterCategory]);

  return (
    <div className={`flex h-screen w-full overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-[#F4F4F4]"}`}>
      <CommunitySidebar isMobileOpen={isSidebarOpen} onMobileClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0 relative">
        <CommunityTopbar
          searchText={searchText}
          setSearchText={setSearchText}
          showCreateButton={true}
          onCreateClick={() => setIsCreateModalOpen(true)}
          setIsRightPanelOpen={() => setIsRightPanelOpen(true)}
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          notifications={[]}
          onAccept={() => {}}
          onReject={() => {}}
        />

        <div className="flex flex-1 overflow-hidden relative">
          <main className="flex-1 overflow-y-auto flex flex-col relative">
            <div className="p-4 lg:p-8 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <h2 className={`text-xl font-bold ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}>
                  Sponsorship Opportunities
                </h2>
                <button
                  onClick={() => setIsRightPanelOpen(true)}
                  className={`lg:hidden flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm border transition-colors ${
                    isDarkMode ? "bg-slate-800 text-white border-slate-700 hover:bg-slate-700" : "bg-white text-[#04445F] border-gray-200 hover:bg-gray-50"
                  }`}
                >
                  <FilterIcon size={16} />
                  <span>Filters</span>
                </button>
              </div>

              <div className="flex flex-col lg:flex-row gap-8 items-start w-full">
                <div className="flex-1 w-full">
                  {filteredSponsorships.length === 0 ? (
                    <div className={`flex flex-col items-center justify-center py-24 rounded-2xl border-2 border-dashed ${
                      isDarkMode ? "border-slate-800 bg-slate-900/50" : "border-gray-200 bg-gray-50/50"
                    }`}>
                      <FilterIcon size={48} className={`mb-4 opacity-20 ${isDarkMode ? "text-slate-400" : "text-gray-400"}`} />
                      <h3 className={`text-lg font-bold mb-2 ${isDarkMode ? "text-slate-300" : "text-gray-700"}`}>
                        No opportunities found
                      </h3>
                      <p className={`text-sm italic text-center max-w-sm ${isDarkMode ? "text-slate-500" : "text-gray-500"}`}>
                        You don't have any sponsorship opportunities matching these filters.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
                      {currentCards.map((card) => (
                        <SponOppCard
                          key={card.id}
                          {...card}
                          onClick={() => setSelectedOpportunity(card)}
                          onEdit={card.id ? handleEdit : undefined}
                          onDelete={card.id ? handleDelete : undefined}
                        />
                      ))}
                    </div>
                  )}

                  {totalPages > 1 && (
                    <div className="flex items-center justify-center gap-6 mt-12 mb-8">
                      <button
                        onClick={() => setCurrentPage((prev) => prev - 1)}
                        disabled={currentPage === 1}
                        className={`px-6 py-2 rounded-full font-medium transition-colors ${
                          currentPage === 1 ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-[#04445F] text-white hover:bg-[#405964]"
                        }`}
                      >
                        Previous
                      </button>
                      <span className="font-bold text-gray-600">Page {currentPage} of {totalPages}</span>
                      <button
                        onClick={() => setCurrentPage((prev) => prev + 1)}
                        disabled={currentPage === totalPages}
                        className={`px-6 py-2 rounded-full font-medium transition-colors ${
                          currentPage === totalPages ? "bg-gray-300 text-gray-500 cursor-not-allowed" : "bg-[#04445F] text-white hover:bg-[#055577]"
                        }`}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <div className="w-full mt-auto">
              <Footer />
            </div>
          </main>

          {/* ✅ CommunityRightPanel with meeting calendar events */}
          <CommunityRightPanel
            isDarkMode={isDarkMode}
            isMobileOpen={isRightPanelOpen}
            onClose={() => setIsRightPanelOpen(false)}
            categories={categoryOptions}
            filterCategory={filterCategory}
            onCategoryChange={(value) => setFilterCategory(value)}
            calendarEvents={calendarEvents}
            onDateClick={handleDateClick}
          />
        </div>

        {selectedOpportunity && (
          <ViewProposalModal
            opportunity={selectedOpportunity}
            onClose={() => setSelectedOpportunity(null)}
          />
        )}

        <CreateSponsorEvent
          isOpen={isCreateModalOpen}
          initialData={editingSponsorship}
          onCancel={() => { setIsCreateModalOpen(false); setEditingSponsorship(null); }}
          onSubmit={() => { setIsCreateModalOpen(false); setEditingSponsorship(null); fetchSponsorships(); }}
        />

        {isSidebarOpen && (
          <div onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity" />
        )}
        {isRightPanelOpen && (
          <div onClick={() => setIsRightPanelOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity" />
        )}
      </div>

      {/* ✅ Meeting Details Modal */}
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
              className={`rounded-2xl shadow-2xl w-full max-w-md p-6 ${isDarkMode ? "bg-gray-900 border border-gray-700" : "bg-white"}`}
            >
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
                    <div className={`mt-2 space-y-1 text-xs ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                      <p>🕐 {meeting.start_time?.slice(0, 5)} – {meeting.end_time?.slice(0, 5)}</p>
                      <p>🏢 Sponsor: {(meeting as any).sponsor_name || (meeting as any).company_name || "Sponsor"}</p>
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

export default CommunityAdminSponsorship;