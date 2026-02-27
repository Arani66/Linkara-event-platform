import React, { useState, useEffect } from "react";
import CommunitySidebar from "../../components/community/CommunitySidebar";
import CommunityTopbar from "../../components/community/CommunityTopbar";
import SponOppCard, {
  SponsorshipProps,
} from "../../components/sponsor/SponOppCard";
import { useTheme } from "../../App";
import Footer from "../../components/Footer";
import Calendar from "../../components/Calendar";
import Filter from "../../components/Filter";
import { Filter as FilterIcon, X } from "lucide-react";
import { sponsorshipAPI } from "../../api/sponsorships.api";
import ViewProposalModal from "../../components/sponsor/SponsorViewProposalModal";
import { useMemo } from "react";

// Import the Create Sponsorship Event form component
import CreateSponsorEvent from "../CreateSponsorEvent";

const CommunityAdminSponsorship: React.FC = () => {
  const { isDarkMode } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [searchText, setSearchText] = useState("");

  //  State to control the Create Modal
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const [sponsorships, setSponsorships] = useState<SponsorshipProps[]>([]);
  const [selectedOpportunity, setSelectedOpportunity] =
    useState<SponsorshipProps | null>(null);

  // 1. State to track the currently selected category
  const [filterCategory, setFilterCategory] = useState("");

  // 2. Dynamically grab all unique categories from your fetched data
  const categoryOptions = useMemo(() => {
    return [
      ...new Set(sponsorships.map((s) => s.category).filter(Boolean)),
    ].sort();
  }, [sponsorships]);

  // 3. Create a filtered list that respects BOTH the search bar and the category filter
  const filteredSponsorships = useMemo(() => {
    return sponsorships.filter((spon) => {
      const matchesSearch =
        searchText === "" ||
        spon.title.toLowerCase().includes(searchText.toLowerCase());
      const matchesCategory =
        filterCategory === "" || spon.category === filterCategory;

      return matchesSearch && matchesCategory;
    });
  }, [sponsorships, searchText, filterCategory]);

  // Pulled fetch function out so we can call it after a new event is created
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

  // new state to hold the data we want to edit
  const [editingSponsorship, setEditingSponsorship] =
    useState<SponsorshipProps | null>(null);

  // 3. The REAL Edit Function
  const handleEdit = (id: number) => {
    // Find the exact sponsorship the user clicked
    const target = sponsorships.find((s) => s.id === id);
    if (target) {
      setEditingSponsorship(target); // Save its data to state
      setIsCreateModalOpen(true); // Open your existing Create form!
    }
  };

  // 2. The REAL Delete Function
  const handleDelete = async (id: number) => {
    try {
      // Tell the backend to delete it for EVERYONE
      await sponsorshipAPI.delete(id);

      // Remove it from the UI instantly
      setSponsorships((prev) => prev.filter((event) => event.id !== id));
      console.log("Permanently deleted event ID:", id);
    } catch (error) {
      console.error("Error deleting event:", error);
      alert("Failed to delete the sponsorship. Please try again.");
    }
  };

  const openCalendar = () => {
    setIsRightPanelOpen(true);
  };

  const openFilters = () => {
    setIsRightPanelOpen(true);
  };

  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 6;
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;

  // Switch to use filteredSponsorships
  const currentCards = filteredSponsorships.slice(
    indexOfFirstCard,
    indexOfLastCard,
  );
  const totalPages = Math.ceil(filteredSponsorships.length / cardsPerPage);

  useEffect(() => {
    setCurrentPage(1);
  }, [searchText, filterCategory]); // Add filterCategory here so page resets to 1 when filtering

  return (
    <div
      className={`flex h-screen w-full overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-[#F4F4F4]"}`}
    >
      <CommunitySidebar
        isMobileOpen={isSidebarOpen}
        onMobileClose={() => setIsSidebarOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0 relative">
        <CommunityTopbar
          searchText={searchText}
          setSearchText={setSearchText}
          showCreateButton={true}
          onCreateClick={() => setIsCreateModalOpen(true)}
          setIsRightPanelOpen={openCalendar}
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          notifications={[]}
          onAccept={() => {}}
          onReject={() => {}}
        />

        {/* WRAPPER: Splits the screen between the scrolling cards and the fixed right panel */}
        <div className="flex flex-1 overflow-hidden relative">
          {/* MAIN SCROLLING CONTENT */}
          <main className="flex-1 overflow-y-auto flex flex-col relative">
            <div className="p-4 lg:p-8 flex-1 flex flex-col">
              <div className="flex justify-between items-center mb-8">
                <h2
                  className={`text-xl font-bold ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}
                >
                  Sponsorship Opportunities
                </h2>

                <button
                  onClick={openFilters}
                  className={`lg:hidden flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm border transition-colors
                  ${isDarkMode ? "bg-slate-800 text-white border-slate-700 hover:bg-slate-700" : "bg-white text-[#04445F] border-gray-200 hover:bg-gray-50"}`}
                >
                  <FilterIcon size={16} />
                  <span>Filters</span>
                </button>
              </div>

              <div className="flex flex-col lg:flex-row gap-8 items-start w-full">
                <div className="flex-1 w-full">
                  {filteredSponsorships.length === 0 ? (
                    <div
                      className={`flex flex-col items-center justify-center py-24 rounded-2xl border-2 border-dashed ${
                        isDarkMode
                          ? "border-slate-800 bg-slate-900/50"
                          : "border-gray-200 bg-gray-50/50"
                      }`}
                    >
                      <FilterIcon
                        size={48}
                        className={`mb-4 opacity-20 ${isDarkMode ? "text-slate-400" : "text-gray-400"}`}
                      />
                      <h3
                        className={`text-lg font-bold mb-2 ${isDarkMode ? "text-slate-300" : "text-gray-700"}`}
                      >
                        No opportunities found
                      </h3>
                      <p
                        className={`text-sm italic text-center max-w-sm ${isDarkMode ? "text-slate-500" : "text-gray-500"}`}
                      >
                        You don't have any sponsorship opportunities matching
                        these filters. Try adjusting them or create a new one!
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
                          currentPage === 1
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-[#04445F] text-white hover:bg-[#405964]"
                        }`}
                      >
                        Previous
                      </button>

                      <span className="font-bold text-gray-600">
                        Page {currentPage} of {totalPages}
                      </span>

                      <button
                        onClick={() => setCurrentPage((prev) => prev + 1)}
                        disabled={currentPage === totalPages}
                        className={`px-6 py-2 rounded-full font-medium transition-colors ${
                          currentPage === totalPages
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-[#04445F] text-white hover:bg-[#055577]"
                        }`}
                      >
                        Next
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
            {/* Footer placed strictly below the padded content */}
            <div className="w-full mt-auto">
              <Footer />
            </div>
          </main>

          {/* Right Sidebar Panel (Filter & Calendar) */}
          <aside
            className={`
              /* Mobile: Fixed sliding panel */
              fixed inset-y-0 right-0 z-50 w-80 shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col
              ${isRightPanelOpen ? "translate-x-0" : "translate-x-full"}
              
              /* Desktop: Static structural panel */
              lg:relative lg:transform-none lg:shadow-none lg:border-l lg:translate-x-0 lg:z-auto lg:flex-shrink-0 lg:w-80
              
              /* Theme Colors */
              ${isDarkMode ? "bg-slate-900 border-gray-700" : "bg-white border-gray-200"}
            `}
          >
            {/* Content lives directly inside <aside> */}

            {/* Mobile Header */}
            <div className="flex items-center justify-between p-4 lg:hidden border-b border-gray-200 dark:border-gray-800">
              <span
                className={`font-bold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}
              >
                Filters & Calendar
              </span>
              <button
                onClick={() => setIsRightPanelOpen(false)}
                className={`p-2 rounded-full transition-colors ${isDarkMode ? "hover:bg-slate-800 text-white" : "hover:bg-gray-100 text-slate-800"}`}
              >
                <X size={24} />
              </button>
            </div>

            {/* Sidebar Content Area */}
            <div
              id="sidebar-content"
              className="p-4 lg:p-0 flex flex-col gap-6 overflow-y-auto lg:overflow-visible"
            >
              {/* Filter Section */}
              <div className="p-4 m-2">
                <h3
                  className={`font-bold mb-3 ${isDarkMode ? "text-white" : "text-gray-800"}`}
                >
                  Filter by Category
                </h3>
                <select
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className={`w-full p-2.5 rounded-lg border focus:ring-2 focus:ring-[#04445F] outline-none transition-all ${
                    isDarkMode
                      ? "bg-gray-800 border-gray-700 text-white"
                      : "bg-white border-gray-300 text-gray-800"
                  }`}
                >
                  <option value="">All Categories</option>
                  {categoryOptions.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>

              {/* Calendar Section */}
              <div className={`p-4 m-2`}>
                <Calendar />
              </div>
            </div>
          </aside>
        </div>

        {selectedOpportunity && (
          <ViewProposalModal
            opportunity={selectedOpportunity}
            onClose={() => setSelectedOpportunity(null)}
          />
        )}

        {/* Render Create Form  */}
        <CreateSponsorEvent
          isOpen={isCreateModalOpen}
          initialData={editingSponsorship}
          onCancel={() => {
            setIsCreateModalOpen(false);
            setEditingSponsorship(null);
          }}
          onSubmit={() => {
            setIsCreateModalOpen(false);
            setEditingSponsorship(null);
            fetchSponsorships(); // Refresh the list automatically after creating!
          }}
        />

        {isSidebarOpen && (
          <div
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          />
        )}

        {/* Mobile Right Panel Overlay */}
        {isRightPanelOpen && (
          <div
            onClick={() => setIsRightPanelOpen(false)}
            className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
          />
        )}
      </div>
    </div>
  );
};

export default CommunityAdminSponsorship;
