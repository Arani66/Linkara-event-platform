import Filter from "../../components/Filter";
import { useTheme } from "../../App";
import SponsorTopBar from "../../components/sponsor/SponsorTopbar";
import SponsorSidebar from "../../components/sponsor/SponsorSidebar";
import RightPanel from "../../components/RightPanelwithFilter";
import bankBanner from '../../assets/bankBanner.jpg';
import bussinesBanner from '../../assets/BussinessBanner.jpg';
import shopbanner from '../../assets/shopbanner.jpg';
import { Images } from "lucide-react";
import AutoCarousel from "../../components/Users/Slider";
import EventCard from "../../components/EventCard";
import ChatbotWidget from "./components/ChatbotWidget";
function UserHomePage() {
  // You would typically get isDarkMode from a global context or state
  const { isDarkMode } = useTheme();
  const handleDateClick = (date: Date) => {
    console.log("Selected date:", date);
  };

  const handleClosePanel = () => {
    console.log("Panel closed");
  };
  const images: string[] = [bankBanner, bussinesBanner, shopbanner];





  return (
    <div className="flex h-screen overflow-hidden">

      <SponsorSidebar />
      <div className='flex-1 flex flex-col'>
        <SponsorTopBar />
        <div className="flex flex-1 overflow-hidden">
          <div className={`flex-1 overflow-y-auto p-6 flex flex-col gap-6  ${isDarkMode ? "bg-gray-900 " : "bg-white"}`}>
            <AutoCarousel images={images} interval={3000} />
            <div className={`flex flex-col gap-6 overflow-y-auto flex-1 `}>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

              </div >
            </div>
          </div>
          <RightPanel isDarkMode={isDarkMode} calendarType="admin" isMobileOpen={false} onClose={() => console.log("Panel closed")} />
        </div>
      </div>

      {/* AI Chatbot widget — fixed overlay, does not affect layout */}
      <ChatbotWidget />

    </div>


  );
}

export default UserHomePage;