import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import UserTopBar from "../../components/Users/UserTopbar";
import CommunityCard from "../../components/community/CommunityCard";
import { useTheme } from "../../App";
import Footer from "../../components/Footer";
import {
  LayoutGrid,
  MessageSquare,
  Calendar as CalendarIcon,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom";
import EventPostCard from "../../components/EventPostCard";
import NewEventCard from "../../components/NewEventCard";
import { communityAPI } from "../../api";
import { authAPI } from "../../api/auth.api";

type FeedTab = "posts" | "events" | "all";

const UserDashboardCommunities2: React.FC = () => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  // 1. Get the explicitly clicked community ID (if any)
  const activeCommunityId = location.state?.activeCommunityId;

  // 2. Safely get the user and their NEW array of joined communities
  const userStr = localStorage.getItem("user");
  const currentUser = userStr ? JSON.parse(userStr) : null;
  const myCommunityIds =
    currentUser?.community_ids ||
    (currentUser?.community_id ? [currentUser.community_id] : []);

  // 3. Define the Target ID globally! (Use the clicked one, or default to their first joined club)
  const targetCommunityId = activeCommunityId || myCommunityIds[0];

  // --- STATE FOR REAL DATA ---
  const [activeTab, setActiveTab] = useState<FeedTab>("all");
  const [events, setEvents] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [myCommunities, setMyCommunities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentCommunityId, setCurrentCommunityId] = useState<number | null>(
    null,
  ); // Track which community we're viewing

  // --- FETCH THE REAL DATA ---
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const API_BASE_URL = "http://localhost:5001";

        // 1. SILENT BACKGROUND REFRESH
        let currentUser = null;
        try {
          const freshUser = await authAPI.getCurrentUser();
          if (freshUser) {
            localStorage.setItem("user", JSON.stringify(freshUser)); // ✅ Update localStorage
            currentUser = freshUser;
          }
        } catch (err) {
          console.error("Failed to refresh user silently", err);
          // Fallback to localStorage
          const userStr = localStorage.getItem("user");
          currentUser = userStr ? JSON.parse(userStr) : null;
        }

        if (!currentUser) {
          console.error("No user found!");
          setLoading(false);
          return;
        }

        // 2. Get the FRESH array of community IDs
        const latestCommunityIds =
          currentUser.community_ids ||
          (currentUser.community_id ? [currentUser.community_id] : []);

        // 3. Determine which community feed to show
        const finalTargetId = activeCommunityId || latestCommunityIds[0];

        if (!finalTargetId) {
          console.error("No community ID found to fetch feed for!");
          setLoading(false);
          return;
        }

        // ✅ Store the current community ID in state
        setCurrentCommunityId(finalTargetId);

        console.log("🎯 Fetching feed for community ID:", finalTargetId); // ✅ Debug log

        // 4. Fetch the Feed using the SPECIFIC community ID
        const feed = await communityAPI.getFeed(finalTargetId);

        console.log("📦 Received feed:", feed); // ✅ Debug log

        const allCommunities = await communityAPI.getAll();
        const activeCommunity = allCommunities.find((c: any) => c.id === finalTargetId);
        const communityName = activeCommunity ? activeCommunity.name : "Community";

        // 5. Transform the Feed
        const transformedEvents =
          feed.events?.map((e: any) => {
            // Check for Cloudinary link OR local link
            const imgTarget = e.image_urls?.[0] || e.image_url; 
            const finalImage = imgTarget ? (imgTarget.startsWith('http') ? imgTarget : `${API_BASE_URL}${imgTarget}`) : undefined;

            return {
              id: e.id,
              eventName: e.title || e.heading,
              description: e.description,
              image: finalImage, 
              document_urls: e.document_urls || [],
              communityName,
              isPublic: e.is_public || e.access_type === 'Public',
              createdAt: e.created_at,
              type: "event" as const,
            };
          }) || [];

        const transformedPosts =
          feed.posts?.map((p: any) => {
            // Check for Cloudinary link OR local link
            const imgTarget = p.image_urls?.[0] || p.image_url;
            const finalImage = imgTarget ? (imgTarget.startsWith('http') ? imgTarget : `${API_BASE_URL}${imgTarget}`) : undefined;

            return {
              id: p.id,
              heading: p.caption,
              description: p.description || p.caption,
              image: finalImage, 
              document_urls: p.document_urls || [], 
              communityName,
              createdAt: p.created_at,
              type: "post" as const,
            };
          }) || [];

        setEvents(transformedEvents);
        setPosts(transformedPosts);

        // 6. Filter My Communities

        const myComms = allCommunities
          .filter((c: any) => latestCommunityIds.includes(c.id)) // ✅ Use fresh IDs from API
          .map((c: any) => ({
            id: c.id,
            name: c.name,
            institution: "Informatics Institute of Technology",
            logo: c.logo_url
              ? (c.logo_url.startsWith('http') ? c.logo_url : `${API_BASE_URL}${c.logo_url}`)
              : "https://via.placeholder.com/150",
            isMember: true,
          }));

        setMyCommunities(myComms);

        //getting member count
        const stats = await communityAPI.getStats(finalTargetId);
        setMemberCount(stats.member_count);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [activeCommunityId]); // ✅ Re-fetch when activeCommunityId changes

  // --- FEED FILTER LOGIC ---
  const getFilteredFeed = () => {
    const allFeed = [...posts, ...events].sort((a, b) => {
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    if (activeTab === "posts")
      return allFeed.filter((item) => item.type === "post");
    if (activeTab === "events")
      return allFeed.filter((item) => item.type === "event");
    return allFeed;
  };

  const feedData = getFilteredFeed();

  // Styling logic for tabs
  const tabNavBg = isDarkMode ? "bg-gray-900" : "bg-[#04445F]";
  const activeTabStyle = isDarkMode
    ? "bg-gray-700 text-blue-400"
    : "bg-white text-[#04445F]";
  const inactiveTabStyle = isDarkMode
    ? "text-gray-400 hover:bg-gray-800"
    : "text-white/70 hover:text-white hover:bg-white/10";

  const [memberCount, setMemberCount] = useState<number>(0);

  const handleLeaveCommunity = async (communityId: number) => {
    if (!window.confirm("Are you sure you want to leave this community?"))
      return;

    try {
      setLoading(true);
      await communityAPI.leaveCommunity(communityId);

      // ✅ Refresh user data
      const freshUser = await authAPI.getCurrentUser();
      if (freshUser) {
        localStorage.setItem("user", JSON.stringify(freshUser));
      }

      navigate("/user/communities"); // Kick them back to the main dashboard
    } catch (error) {
      console.error("Failed to leave:", error);
      alert("Could not leave the community. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen w-full overflow-hidden bg-[#F8F9FA] dark:bg-slate-950">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 h-full">
        <UserTopBar />

        <main className="flex-1 flex overflow-hidden relative">
          {/* MIDDLE SCROLL SECTION (The Feed) */}
          <div
            className={`flex-1 flex flex-col overflow-y-auto relative ${isDarkMode ? "bg-slate-900" : "bg-[#F4F4F4]"}`}
          >
            <div className="flex-1 pb-20 max-w-[680px] mx-auto w-full px-4 py-6">
              {/* Flex container for back and leave buttons */}
              <div className="flex items-center justify-between mb-4">
                {/* Back Button (Left) */}
                <button
                  onClick={() => navigate("/user/communities")}
                  className={`text-sm font-bold flex items-center hover:underline transition-colors ${
                    isDarkMode
                      ? "text-slate-300 hover:text-white"
                      : "text-[#04445F] hover:text-[#4EBE81]"
                  }`}
                >
                  ← Back to Communities
                </button>

                {/* Leave Community Button (Right) */}
                {currentCommunityId && (
                  <button
                    onClick={() => handleLeaveCommunity(currentCommunityId)}
                    className="text-xs font-bold text-red-500 hover:text-white hover:bg-red-500 border border-red-500 px-3 py-1.5 rounded-lg transition-all"
                  >
                    Leave Community
                  </button>
                )}
              </div>

              {/* MOBILE COMMUNITIES CHIP LIST (Visible only on < lg screens) */}
              <div
                className="lg:hidden flex overflow-x-auto gap-2 pb-4 mb-2"
                style={{ scrollbarWidth: "none", msOverflowStyle: "none" }} // Hides ugly scrollbars on mobile
              >
                {/* For webkit browsers to hide scrollbar */}
                <style>{`
                  .lg\\:hidden::-webkit-scrollbar { display: none; }
                `}</style>

                {myCommunities.map((card) => (
                  <CommunityCard
                    key={`mobile-${card.id}`}
                    {...card}
                    isChip={true} // Forces it into your chip style!
                    isActive={card.id === currentCommunityId}
                  />
                ))}
              </div>

              {/* TAB NAVIGATION */}
              <div
                className={`rounded-2xl overflow-hidden border mb-6 shadow-sm ${
                  isDarkMode
                    ? "border-gray-700 bg-gray-900"
                    : "border-gray-200 bg-white"
                }`}
              >
                <div
                  className={`${tabNavBg} px-3 py-2.5 rounded-t-2xl border-b ${isDarkMode ? "border-slate-800" : "border-transparent"}`}
                >
                  <div className="flex items-center gap-1">
                    {(
                      [
                        {
                          key: "all",
                          label: "All Activity",
                          icon: <LayoutGrid size={14} />,
                          count: null,
                        },
                        {
                          key: "posts",
                          label: "Posts",
                          icon: <MessageSquare size={14} />,
                          count: feedData.filter((item) => item.type === "post")
                            .length, // Auto-calculates!
                        },
                        {
                          key: "events",
                          label: "Events",
                          icon: <CalendarIcon size={14} />,
                          count: feedData.filter(
                            (item) => item.type === "event",
                          ).length, // Auto-calculates!
                        },
                      ] as const
                    ).map((tab) => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                          activeTab === tab.key
                            ? activeTabStyle
                            : inactiveTabStyle
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                        {/* The little number badge! */}
                        {tab.count !== null && (
                          <span
                            className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                              activeTab === tab.key
                                ? "bg-[#04445F] text-white"
                                : isDarkMode
                                  ? "bg-gray-700 text-gray-300"
                                  : "bg-white/20 text-white"
                            }`}
                          >
                            {tab.count}
                          </span>
                        )}
                      </button>
                    ))}
                    {/* Member count pill */}
                    <div
                      className={`ml-auto flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold cursor-default
                        ${isDarkMode ? "text-gray-400" : "text-white/70"}`}
                    >
                      <Users size={16} />
                      <span>Members</span>

                      {/* The exact little number badge style you wanted! */}
                      <span
                        className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                          isDarkMode
                            ? "bg-gray-700 text-gray-300"
                            : "bg-white/20 text-white"
                        }`}
                      >
                        {memberCount}
                      </span>
                    </div>
                  </div>
                </div>

                {/* THE ACTUAL FEED */}
                <div className="p-4 space-y-4">
                  {loading ? (
                    <p className="text-center py-10 text-gray-500">
                      Loading feed...
                    </p>
                  ) : feedData.length > 0 ? (
                    <AnimatePresence mode="wait">
                      {feedData.map((item) => (
                        <motion.div
                          key={`${item.type}-${item.id}`}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                        >
                          {item.type === "post" ? (
                            <EventPostCard {...item} />
                          ) : (
                            <NewEventCard {...item} />
                          )}
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  ) : (
                    <div
                      className={`flex flex-col items-center justify-center py-16 ${isDarkMode ? "text-slate-500" : "text-gray-400"}`}
                    >
                      <LayoutGrid size={48} className="mb-4 opacity-30" />
                      <p className="text-sm font-medium italic">
                        {activeTab === "posts" && "No posts found."}
                        {activeTab === "events" && "No events found."}
                        {activeTab === "all" &&
                          "No activity found in this community."}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <Footer />
          </div>

          {/* RIGHT SIDEBAR */}
          <aside
            className={`hidden lg:flex w-1/4 flex-col p-6 overflow-y-auto border-l z-10 ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-white border-gray-200"}`}
          >
            <h2
              className={`text-sm font-bold mb-4 ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}
            >
              My Communities
            </h2>
            <div className="flex flex-col gap-3">
              {" "}
              {/*  Changed gap-4 to gap-3 for tighter spacing */}
              {myCommunities.map((card) => (
                <CommunityCard
                  key={card.id}
                  {...card}
                  compact={true} //Force compact view in sidebar
                  isActive={card.id === currentCommunityId} //Highlight the active one
                  onLeave={handleLeaveCommunity}
                />
              ))}
            </div>
          </aside>
        </main>
      </div>
    </div>
  );
};

export default UserDashboardCommunities2;
