import React from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";
import verteximg from "../assets/vertex for community2.jpg";
import robotnexus from "../assets/robotnexusvolunteer.jpg";
import CommunityCard from "../components/community/CommunityCard";
import { myCommunities } from "./UserDashboardCommunities1";
import CommunityFeedPosts, {
  CommunityFeedProps,
} from "../components/community/CommunityFeedPosts";
import { useTheme } from "../App";
import Footer from "../components/Footer";
import { useNavigate } from "react-router-dom";

{
  /*Mock Data */
}
const CommunityFeed: CommunityFeedProps[] = [
  {
    title: "The wait for Vertex is nearly over",
    description:
      "Vertex’25 is not just an event, it’s where learners become builders, and builders become innovators.",
    countdown:
      "6 days more! The countdown continues. Let’s build the future together.",
    link: "Register Now https://vertex25.app/register",
    hastags: [
      "#vertex25",
      "#ieeeras",
      "#ras",
      "#iitlife",
      "#ieeerasiit",
      "#robotics",
      "#innovation",
    ],
    image: verteximg,
  },
  {
    title: "Volunteer Applications are now open for RobotNexus 3!",
    description:
      "Be part of RobotNexus and help us take innovation to the next level. We’re looking for passionate individuals to make a real impact.",
    link: "Apply now : https://bit.ly/4bBkfjc",
    hastags: [
      "#robotnexus3",
      "#ieeeras",
      "#ieee",
      "#ieeeiit",
      "#iitlife",
      "#robotics",
      "#automation",
    ],
    image: robotnexus,
  },
];

const UserDashboardCommunities2: React.FC= ({
}) => {
  const { isDarkMode } = useTheme();

  return (
    <div className="flex flex-col md:flex-row h-screen w-full overflow-hidden bg-[#F8F9FA]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 h-full">
        <TopBar />
        <main className="flex-1 flex overflow-hidden relative">
          {/*Middle scroll section */}
          <div
            className={`flex-1 flex flex-col overflow-y-auto relative ${isDarkMode ? "bg-slate-900" : "bg-transparent"}`}
          >
            <div className="flex-1 pb-20">
              {/* Mobile Only Horizontal List */}
              <div className="lg:hidden flex overflow-x-auto gap-3 p-4 mb-2 scrollbar-hide w-full flex-none">
                {myCommunities.map((card) => (
                    <CommunityCard 
                      key={card.name} 
                      {...card} 
                      compact={true} 
                      // isActive={card.name === "IEEE"} 
                    />
                ))}
              </div>
              <CommunityFeedPosts
                posts={CommunityFeed}
              />
            </div>
            <Footer />
          </div>

          {/*Right section - community cards */}
          <aside
            className={`hidden lg:flex w-1/4 flex-col p-6 overflow-y-auto border-l z-10 ${
              isDarkMode
                ? "bg-slate-950 border-slate-800"
                : "bg-white border-gray-200"
            } `}
          >
            <h2
              className={`text-sm font-bold mb-4 ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}
            >
              My Communities
            </h2>
            <div className="flex flex-col gap-4">
              {myCommunities.map((card) => (
                <div
                  key={card.name}
                  className="transform scale-90 origin-top-left w-[111%]"
                >
                  <CommunityCard
                    {...card}
                    //isActive={card.name === "IEEE"}
                  />
                </div>
              ))}
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
};
export default UserDashboardCommunities2;
