import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import UserTopBar from "../../components/Users/UserTopbar";
import CommunityCard, {
  CommunityProps,
} from "../../components/community/CommunityCard";
import { useTheme } from "../../App";
import { useNavigate } from "react-router-dom";
import { communityAPI } from "../../api";
import { authAPI } from "../../api/auth.api";

const UserDashboardCommunities1: React.FC = () => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();

  type FilterTab = "ALL" | "JOINED" | "SUGGESTED";
  const [searchText, setSearchText] = useState("");
  const [activeFilter, setActiveFilter] = useState<FilterTab>("ALL");

  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white"; // For the tabs later

  // --- STATE FOR REAL DATA ---
  const [myCommunities, setMyCommunities] = useState<CommunityProps[]>([]);
  const [suggestedCommunities, setSuggestedCommunities] = useState<
    CommunityProps[]
  >([]);
  const [loading, setLoading] = useState(true);

  // --- FETCH & FILTER DATA ---
  useEffect(() => {
    const fetchCommunities = async () => {
      try {
        setLoading(true);

        // 1. SILENT BACKGROUND REFRESH: Grab the absolute latest profile first!
        let freshUser = null;
        try {
          freshUser = await authAPI.getCurrentUser();
        } catch (err) {
          console.error("Failed to refresh user profile silently", err);
        }

        // 2. Grab all the clubs
        const allCommunities = await communityAPI.getAll();
        const API_BASE_URL = "http://localhost:5001";

        // 3. Use the fresh user if we got it, otherwise fallback to the old snapshot
        const userStr = localStorage.getItem("user");
        const currentUser = freshUser || (userStr ? JSON.parse(userStr) : null);

        const myCommunityIds =
          currentUser?.community_ids ||
          (currentUser?.community_id ? [currentUser.community_id] : []);

        const myComms: CommunityProps[] = [];
        const suggestedComms: CommunityProps[] = [];

        allCommunities.forEach((c: any) => {
          // Ask "Is this club's ID inside our list of joined IDs?"
          const isJoined = myCommunityIds.includes(c.id);

          const mappedCommunity: CommunityProps = {
            id: c.id,
            name: c.name || "Unnamed Community",
            institution: "Informatics Institute of Technology",
            logo: c.logo_url
              ? c.logo_url.startsWith("http")
                ? c.logo_url
                : `${API_BASE_URL}${c.logo_url}`
              : "https://via.placeholder.com/150",
            isMember: isJoined,
          };

          // Sort into the correct bucket
          if (isJoined) {
            myComms.push(mappedCommunity);
          } else {
            suggestedComms.push(mappedCommunity);
          }
        });

        setMyCommunities(myComms);
        setSuggestedCommunities(suggestedComms);
      } catch (error) {
        console.error("Failed to fetch communities:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchCommunities();
  }, []);

  const filteredMyComms = myCommunities.filter((c) =>
    c.name.toLowerCase().includes(searchText.toLowerCase()),
  );
  const filteredSuggestedComms = suggestedCommunities.filter((c) =>
    c.name.toLowerCase().includes(searchText.toLowerCase()),
  );

  const showJoined = activeFilter === "ALL" || activeFilter === "JOINED";
  const showSuggested = activeFilter === "ALL" || activeFilter === "SUGGESTED";

  return (
    <div
      className={`flex h-screen w-full overflow-hidden ${isDarkMode ? "text-slate-100 bg-slate-950" : "bg-[#F8F9FA]"}`}
    >
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 h-screen">
        <UserTopBar searchText={searchText} setSearchText={setSearchText} />
        <main className="flex-1 overflow-y-auto pt-6 pb-20 px-4 md:px-10 scrollbar-hide">
          {loading ? (
            <div className="flex justify-center items-center h-64">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#04445F]"></div>
            </div>
          ) : (
            <>
              {/* FILTER TABS */}
              <div className="mb-6 px-2 md:px-10">
                <div
                  className={`${cardBg} p-1 sm:p-1.5 rounded-xl shadow-sm border ${
                    isDarkMode ? "border-gray-700" : "border-slate-200"
                  } w-full sm:w-fit flex gap-1 sm:gap-2 overflow-x-auto scrollbar-hide`}
                >
                  {(
                    [
                      {
                        label: "ALL",
                        count:
                          myCommunities.length + suggestedCommunities.length,
                        dot: "bg-blue-400",
                      },
                      {
                        label: "JOINED",
                        count: myCommunities.length,
                        dot: "bg-green-400",
                      },
                      {
                        label: "SUGGESTED",
                        count: suggestedCommunities.length,
                        dot: "bg-amber-400",
                      },
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.label}
                      onClick={() => setActiveFilter(item.label as FilterTab)}
                      className={`flex items-center justify-center gap-1.5 px-2 sm:px-4 py-2 rounded-lg text-[10px] sm:text-xs font-bold transition-all whitespace-nowrap flex-1 sm:flex-none ${
                        activeFilter === item.label
                          ? "bg-[#04445F] text-white shadow-md"
                          : isDarkMode
                            ? "text-gray-400 hover:bg-gray-700"
                            : "text-gray-500 hover:bg-gray-100"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${item.dot}`}
                      />
                      {item.label}
                      <span
                        className={`ml-1 text-[9px] px-1.5 py-0.5 rounded-full ${
                          activeFilter === item.label
                            ? "bg-white/20"
                            : isDarkMode
                              ? "bg-gray-700"
                              : "bg-gray-100"
                        }`}
                      >
                        {item.count}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* MY COMMUNITIES SECTION */}
              {showJoined && (
                <div className="mb-8 px-2 md:px-10">
                  <h2
                    className={`text-base font-bold mb-6 ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}
                  >
                    My Communities
                  </h2>
                  {myCommunities.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8 mb-4">
                      {filteredMyComms.map((card, index) => (
                        <CommunityCard key={index} {...card} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic text-sm">
                      You haven't joined any communities yet.
                    </p>
                  )}
                </div>
              )}

              {/* SUGGESTED COMMUNITIES SECTION */}
              {showSuggested && (
                <div className="mb-14 px-2 md:px-10">
                  <div
                    className={`text-base font-bold mb-6 ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}
                  >
                    Suggested for you
                  </div>
                  {suggestedCommunities.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8 mb-4">
                      {filteredSuggestedComms.map((card, index) => (
                        <CommunityCard key={index} {...card} />
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic text-sm">
                      No new communities to suggest right now.
                    </p>
                  )}
                </div>
              )}
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserDashboardCommunities1;
