import React, { useState,useEffect } from "react";
import SponsorSidebar from "../../components/sponsor/SponsorSidebar";
import SponsorTopBar from "../../components/sponsor/SponsorTopbar";
import SponOppCard, {
  SponsorshipProps,
} from "../../components/sponsor/SponOppCard";
import { useTheme } from "../../App";
import Footer from "../../components/Footer";
import Calendar from "../../components/Calendar";
import Filter from "../../components/Filter";
import { Filter as FilterIcon, X } from "lucide-react";
import {sponsorshipAPI} from "../../api/sponsorships.api";
import ViewProposalModal from "./SponsorViewProposalModal";

// {
//   /*Mock Data */
// }
// const SponsorshipOpportunityCard: SponsorshipProps[] = [
//   {
//     id: 1,
//     community_id: 1,
//     category: "Sports",
//     visibility: "Private",
//     image_url:
//       "https://media.istockphoto.com/id/1355687112/photo/various-sport-equipment-gear.jpg?s=612x612&w=0&k=20&c=JOizKZg68gs_7lxjM3YLrngeS-7dGhBXL8b-wDBrYUE=",
//     title: "IIT SportsMeet 2025",
//     description: "Become the title sponsor of our Prestigious SportsMeet",
//     budget_required: 20000,
//     deadline: "June 15,2025",
//     location: "IIT Campus",
//   },
//   {
//     id: 2,
//     community_id: 1,
//     category: "Music",
//     visibility: "Public",
//     image_url:
//       "https://media.istockphoto.com/id/624697742/photo/christmas-decorations-on-the-sheets-with-notes.jpg?s=612x612&w=0&k=20&c=Yoyul9EKaXpixVRWgiZvWON_d1LZmolft4ohb92SQEI=",
//     title: "Christmas Carols ",
//     description: "Become the sponsor of our annual Christmas Carols",
//     budget_required: 50000,
//     deadline: "June 15,2025",
//     location: "IIT Campus",
//   },
//   {
//     id: 3,
//     community_id: 1,
//     category: "Entertainment",
//     visibility: "Public",
//     image_url:
//       "https://static.vecteezy.com/system/resources/thumbnails/038/468/784/small/ai-generated-valentines-day-is-approaching-and-we-are-sharing-valentine-ideas-free-photo.jpg",
//     title: "Sally’s Manor",
//     description: "Become the title sponsor of a night to remember",
//     budget_required: 50000,
//     deadline: "June 15,2025",
//     location: "IIT Campus",
//   },
//   {
//     id: 4,
//     community_id: 1,
//     category: "Sports",
//     visibility: "Private",
//     image_url:
//       "https://media.istockphoto.com/id/1355687112/photo/various-sport-equipment-gear.jpg?s=612x612&w=0&k=20&c=JOizKZg68gs_7lxjM3YLrngeS-7dGhBXL8b-wDBrYUE=",
//     title: "IIT SportsMeet 2025",
//     description: "Become the title sponsor of our Prestigious SportsMeet",
//     budget_required: 20000,
//     deadline: "June 15,2025",
//     location: "IIT Campus",
//   },
//   {
//     id: 5,
//     community_id: 1,
//     category: "Entertainment",
//     visibility: "Public",
//     image_url:
//       "https://static.vecteezy.com/system/resources/thumbnails/038/468/784/small/ai-generated-valentines-day-is-approaching-and-we-are-sharing-valentine-ideas-free-photo.jpg",
//     title: "Sally’s Manor",
//     description: "Become the title sponsor of a night to remember",
//     budget_required: 50000,
//     deadline: "June 15,2025",
//     location: "IIT Campus",
//   },
// ];

const SponsorshipDashboardSponsorship: React.FC = () => {
  const { isDarkMode } = useTheme();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  // Options: 'top' (default) or 'calendar'
  const [targetSection, setTargetSection] = useState<"top" | "calendar">("top");

// State to hold real sponsorships from backend
  const [sponsorships, setSponsorships] = useState<SponsorshipProps[]>([]);

  // 2. Now your fetch block can safely use setSponsorships
  useEffect(() => {
    const fetchSponsorships = async () => {
      try {
        const response = await sponsorshipAPI.getAll();
        
        if (Array.isArray(response)) {
          setSponsorships(response); // Capital 'S'!
        } else if (response && response.data) {
          setSponsorships(response.data); // Capital 'S'!
        }

      } catch (error) {
        console.error("Failed to fetch sponsorships:", error);
      }
    };

    fetchSponsorships();
  }, []);

  // Handler to open specifically for Calendar
  const openCalendar = () => {
    setTargetSection("calendar");
    setIsSidebarOpen(true);
  };

  // Handler to open specifically for Filters (Default)
  const openFilters = () => {
    setTargetSection("top");
    setIsSidebarOpen(true);
  };

  // Effect to handle the scrolling when the sidebar opens
  React.useEffect(() => {
    if (isSidebarOpen && targetSection === "calendar") {
      // Small timeout to ensure the sidebar has rendered/slid in
      setTimeout(() => {
        const calendarElement = document.getElementById("calendar-section");
        if (calendarElement) {
          calendarElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);
    } else if (isSidebarOpen && targetSection === "top") {
      // Optional: Scroll to top if filter clicked
      const sidebar = document.getElementById("sidebar-content");
      if (sidebar) sidebar.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [isSidebarOpen, targetSection]);

  // --- PAGINATION STATES ---
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 6; // How many cards do you want per page?

  // This state tracks which event the user wants to see details for
  const [selectedOpportunity, setSelectedOpportunity] = useState<SponsorshipProps | null>(null);

  // --- PAGINATION MATH ---
  // 1. Figure out which cards belong on the current page
  const indexOfLastCard = currentPage * cardsPerPage;
  const indexOfFirstCard = indexOfLastCard - cardsPerPage;
  
  // 2. "Slice" the giant array into a smaller array of just 6 cards!
  const currentCards = sponsorships.slice(indexOfFirstCard, indexOfLastCard);
  
  // 3. Calculate total pages so we know when to disable the "Next" button
  const totalPages = Math.ceil(sponsorships.length / cardsPerPage);

  return (
    // Root Wrapper: Stops whole page from scrolling horizontally or vertically
    <div
      className={`flex h-screen w-full overflow-hidden ${isDarkMode ? "bg-slate-950" : "bg-[#F4F4F4]"}`}
    >
      <SponsorSidebar/>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <SponsorTopBar
          searchText={searchText}
          setSearchText={setSearchText}
          setIsRightPanelOpen={openCalendar}
          isSidebarOpen={isSidebarOpen}
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        {/* The Scrolling Container */}
        <main className="flex-1 overflow-y-auto flex flex-col relative">
          {/* Inner Content Wrapper (This gets padding, so Footer doesn't) */}
          <div className="p-4 lg:p-8 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-8">
              <h2
                className={`text-xl font-bold ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}
              >
                Sponsorship Opportunities
              </h2>

              {/* Mobile Filter Button */}
              <button
                onClick={openFilters}
                className={`lg:hidden flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold shadow-sm border transition-colors
                                ${
                                  isDarkMode
                                    ? "bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
                                    : "bg-white text-[#04445F] border-gray-200 hover:bg-gray-50"
                                }`}
              >
                <FilterIcon size={16} />
                <span>Filters</span>
              </button>
            </div>

            {/* Flex Layout: Cards on Left, Sidebar on Right */}
            <div className="flex flex-col lg:flex-row gap-8 items-start w-full">
              {/* Cards Section */}
              <div className="flex-1 w-full">
                {/* Changed to 2xl:grid-cols-3 to prevent desktop squashing */}
                <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6">
                  {currentCards.map((card) => (
                    <SponOppCard key={card.id} {...card} 
                      onClick={() => setSelectedOpportunity(card)}
                    />
                  ))}
                </div>

                {/* --- PAGINATION CONTROLS --- */}
                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-6 mt-12 mb-8">
                    <button
                      onClick={() => setCurrentPage(prev => prev - 1)}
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
                      onClick={() => setCurrentPage(prev => prev + 1)}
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

              {/* Right Sidebar */}
              <aside
                className={`
                                fixed inset-y-0 right-0 z-50 w-80 shadow-2xl transform transition-transform duration-300 ease-in-out
                                lg:relative lg:transform-none lg:w-80 lg:shadow-none lg:block lg:inset-auto lg:bg-transparent
                                ${isSidebarOpen ? "translate-x-0" : "translate-x-full lg:translate-x-0"}
                                ${isDarkMode ? "bg-slate-900 lg:bg-transparent" : "bg-white lg:bg-transparent"}
                                flex flex-col
                            `}
              >
                {/* Mobile Close Button Header */}
                <div className="flex items-center justify-between p-4 lg:hidden border-b border-gray-200 dark:border-gray-800">
                  <span
                    className={`font-bold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}
                  >
                    Filters
                  </span>
                  <button
                    onClick={() => setIsSidebarOpen(false)}
                    className={`p-2 rounded-full transition-colors ${isDarkMode ? "hover:bg-slate-800 text-white" : "hover:bg-gray-100 text-slate-800"}`}
                  >
                    <X size={24} />
                  </button>
                </div>

                {/* Sidebar Content */}
                <div
                  id="sidebar-content"
                  className="p-4 lg:p-0 flex flex-col gap-6 overflow-y-auto lg:overflow-visible"
                >
                  {/* Filter: Visible everywhere */}
                  <div
                    className={`rounded-xl shadow-sm border ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"}`}
                  >
                    <Filter />
                  </div>

                  {/* Calendar Wrapper */}
                  <div
                    id="calendar-section"
                    className={`lg:block rounded-xl shadow-sm border p-4 ${isDarkMode ? "bg-slate-900 border-slate-800" : "bg-white border-gray-100"}`}
                  >
                    <Calendar />
                  </div>
                </div>
              </aside>
            </div>
          </div>

          {/* Footer - Full width at the bottom */}
          <div className="w-full mt-auto">
            <Footer />
          </div>

          {/* --- NEW: THE MODAL COMPONENT --- */}
          {/* Only render if selectedOpportunity is not null */}
          {selectedOpportunity && (
            <ViewProposalModal 
              opportunity={selectedOpportunity} 
              onClose={() => setSelectedOpportunity(null)} 
            />)}

          {/* Mobile Backdrop Overlay */}
          {isSidebarOpen && (
            <div
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm transition-opacity"
            />
          )}
        </main>
      </div>
    </div>
  );
};

export default SponsorshipDashboardSponsorship;
