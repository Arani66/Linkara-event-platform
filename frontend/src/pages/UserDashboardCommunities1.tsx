import React from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";
import CommunityCard, { CommunityProps } from "../components/community/CommunityCard";
import { useTheme } from "../App";
import { useNavigate } from "react-router-dom";


{
  /*Mock Data */
}
export const myCommunities: CommunityProps[] = [
  {
    name: "IEEE",
    institution: "Informatics Institute of Technology",
    logo: "https://upload.wikimedia.org/wikipedia/commons/5/56/Ieee_blue.jpg",
    isMember: true,
  },
  {
    name: "Rotaract",
    institution: "Informatics Institute of Technology",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoa16AXvFiBcZTG9TJYCoEdOnESsDN2UV1-Q&s",
    isMember: true,
  },
];

const suggestedCommunities: CommunityProps[] = [
  {
    name: "Toastmasters",
    institution: "Informatics Institute of Technology",
    logo: "https://apiit.lk/wp-content/uploads/2024/02/302049915_499362005526900_374590494539617144_n.jpg",
    isMember: false,
  },
  {
    name: "Mozilla",
    institution: "Informatics Institute of Technology",
    logo: "https://avatars.githubusercontent.com/u/32569402?s=280&v=4",
    isMember: false,
  },
  {
    name: "Leo Club",
    institution: "Informatics Institute of Technology",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_lsDvmDgs3hoBdm_F7fncsCU57pHn9fYv3w&s",
    isMember: false,
  },
];

const UserDashboardCommunities1: React.FC = ({
}) => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();

  return (
    <div
      className={`flex h-screen w-full overflow-hidden ${isDarkMode ? "text-slate-100 bg-slate-950" : "bg-[#F8F9FA]"}`}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 h-screen">
        <TopBar />
        <main className="flex-1 overflow-y-auto pt-6 pb-20 px-4 md:px-10 scrollbar-hide">
          <div className="mb-8 px-10">
            <h2
              className={`text-base font-bold mb-6 ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}
            >
        
              My Communities
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8 mb-4">
              {myCommunities.map((card, index) => (
                <CommunityCard
                  key={index} {...card}
                  
                />
              ))}
            </div>
          </div>
          <div className="mb-14 px-10">
            <div
              className={`text-base font-bold mb-6 ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}
            >

              Suggested for you
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8 mb-4">
              {suggestedCommunities.map((card,index) => (
                <CommunityCard
                  key={index} {...card}
                />
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
export default UserDashboardCommunities1;
