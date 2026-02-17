import React, { useState, useRef, useEffect } from "react";
import CommunitySidebar from "../../components/community/CommunitySidebar";
import CommunityTopBar from "../../components/community/CommunityTopbar";
import RightPanel from "../../components/RightPanel";
import CreatePost from "../CreatePost";
import CreateEvent from "../CreateEvent";
import EventPostCard from "../../components/EventPostCard";
import NewEventCard from "../../components/NewEventCard";
import communityLogo from "../../assets/IEEE-Logo.png";
import { useTheme } from "../../App";
import { AnimatePresence, motion } from "framer-motion";
import {
  Users,
  MessageSquare,
  Calendar as CalendarIcon,
  SearchX,
  Plus,
  LayoutGrid,
} from "lucide-react";
import { communityAPI } from "../../api/community.api"; // ✅ ADDED
import { joinRequestAPI } from "../../api/joinRequest.api"; // ✅ ADDED
import { useNavigate, useLocation } from "react-router-dom"; // ✅ ADDED for routing

/* ---------- Types ---------- */
type Event = {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  sponsor: string;
  hashtags?: string[];
  image?: string;
  pinned?: boolean;
  isPublic?: boolean;
};

type Post = {
  id: number;
  caption: string;
  link?: string;
  hashtags?: string[];
  image?: string;
};

type JoinRequest = {
  id: number;
  name: string;
  email: string;
};

const CommunityAdminDashboard: React.FC = () => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate(); // ✅ ADDED
  const location = useLocation(); // ✅ ADDED

  /* ---------- UI State ---------- */
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<"post" | "event" | null>(null);
  const [createDropdownOpen, setCreateDropdownOpen] = useState(false);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);

  /* ---------- Data State ---------- */
  const [searchText, setSearchText] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [memberCount, setMemberCount] = useState(0);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);

  // ✅ ADDED: Loading and error states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const createBtnRef = useRef<HTMLDivElement>(null);

  /* ---------- Theme Sync ---------- */
  const middlePanelBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";

  /* ---------- Routing Logic (Synchronize URL with activeForm) ---------- */
  
  // ✅ ADDED: Sync internal state with URL on load/change
  useEffect(() => {
    if (location.pathname.endsWith("/create-post")) {
      setActiveForm("post");
    } else if (location.pathname.endsWith("/create-event")) {
      setActiveForm("event");
    } else {
      setActiveForm(null);
    }
  }, [location.pathname]);

  // ✅ ADDED: Sync URL with internal state changes
  const handleSetActiveForm = (form: "post" | "event" | null) => {
    setActiveForm(form);
    if (form === "post") {
      navigate("/communityadmin/home/create-post");
    } else if (form === "event") {
      navigate("/communityadmin/home/create-event");
    } else {
      navigate("/communityadmin/home");
    }
  };

  /* ---------- API INTEGRATION ---------- */

  // ✅ ADDED: Fetch all data on mount
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        // Fetch stats (member count, posts count, events count)
        const stats = await communityAPI.getStats();
        setMemberCount(stats.member_count);

        // Fetch feed (events + posts)
        const feed = await communityAPI.getFeed();
        
        // Transform events from feed to match component format
        const transformedEvents = feed.events.map((e: any) => ({
          id: e.id,
          title: e.title,
          description: e.description,
          date: e.event_date,
          time: e.event_time,
          sponsor: e.sponsor_name || '',
          image: e.image_url,
          pinned: e.pinned,
          isPublic: e.is_public,
          hashtags: [],
        }));
        
        // Transform posts from feed to match component format
        const transformedPosts = feed.posts.map((p: any) => ({
          id: p.id,
          caption: p.caption,
          link: p.link,
          hashtags: p.hashtags,
          image: p.image_url,
        }));

        setEvents(transformedEvents);
        setPosts(transformedPosts);

        // Fetch join requests
        const requests = await joinRequestAPI.getAll();
        setJoinRequests(requests);

      } catch (err: any) {
        console.error('Failed to fetch dashboard data:', err);
        setError(err.error || 'Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  /* ---------- Handlers ---------- */

  // ✅ UPDATED: Accept request with API call
  const handleAcceptRequest = async (id: number) => {
    try {
      await joinRequestAPI.accept(id);
      setJoinRequests((prev) => prev.filter((req) => req.id !== id));
      setMemberCount((prev) => prev + 1);
    } catch (err: any) {
      console.error('Failed to accept request:', err);
      alert(err.error || 'Failed to accept request');
    }
  };

  // ✅ UPDATED: Reject request with API call
  const handleRejectRequest = async (id: number) => {
    try {
      await joinRequestAPI.reject(id);
      setJoinRequests((prev) => prev.filter((req) => req.id !== id));
    } catch (err: any) {
      console.error('Failed to reject request:', err);
      alert(err.error || 'Failed to reject request');
    }
  };

  // Note: Create post/event handlers are your teammate's work
  // Keep them as-is for now
  const handleCreatePost = (data: any) => {
    const newPost = {
      id: Date.now(),
      caption: data.caption,
      link: data.link,
      hashtags: data.hashtags,
      image: data.image ? URL.createObjectURL(data.image) : undefined,
    };
    setPosts([newPost, ...posts]);
    handleSetActiveForm(null); // ✅ Updated to handle routing
  };

  const handleCreateEvent = (data: any) => {
    const newEvent: Event = {
      id: Date.now(),
      title: data.title,
      description: data.description,
      date: data.date,
      time: data.time,
      sponsor: data.sponsor,
      image: data.image,
      hashtags: [],
      isPublic: data.isPublic,
    };
    setEvents([newEvent, ...events]);
    handleSetActiveForm(null); // ✅ Updated to handle routing
  };

  /* ---------- Filter Logic ---------- */
  const filteredEvents = events.filter((e) =>
    e.title.toLowerCase().includes(searchText.toLowerCase()),
  );

  const filteredPosts = posts.filter((p) =>
    p.caption?.toLowerCase().includes(searchText.toLowerCase()),
  );

  // ✅ ADDED: Show loading state
  if (loading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <CommunitySidebar
          isMobileOpen={isSidebarOpen}
          onMobileClose={() => setIsSidebarOpen(false)}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className={`text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#04445F] mx-auto mb-4"></div>
            <p className="text-sm font-medium">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  // ✅ ADDED: Show error state
  if (error) {
    return (
      <div className="flex h-screen overflow-hidden">
        <CommunitySidebar
          isMobileOpen={isSidebarOpen}
          onMobileClose={() => setIsSidebarOpen(false)}
        />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-red-500">
            <p className="text-lg font-bold mb-2">Error Loading Dashboard</p>
            <p className="text-sm">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* SIDEBAR */}
      <CommunitySidebar
        isMobileOpen={isSidebarOpen}
        onMobileClose={() => setIsSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        {/* TOPBAR */}
        <CommunityTopBar
          ref={createBtnRef}
          searchText={searchText}
          setSearchText={setSearchText}
          showCreateButton
          onCreateClick={() => setCreateDropdownOpen(!createDropdownOpen)}
          notifications={joinRequests}
          onAccept={handleAcceptRequest}
          onReject={handleRejectRequest}
          setIsRightPanelOpen={setIsRightPanelOpen}
          isSidebarOpen={isSidebarOpen}
          onSidebarToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        <div className="flex flex-1 overflow-hidden relative">
          {/* CREATE ACTION DROPDOWN */}
          <AnimatePresence>
            {createDropdownOpen && (
              <>
                <div
                  className="fixed inset-0 z-30"
                  onClick={() => setCreateDropdownOpen(false)}
                />
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute right-4 md:right-10 lg:right-72 top-2 w-52 rounded-xl shadow-xl border z-40 overflow-hidden ${
                    isDarkMode
                      ? "bg-gray-900 border-gray-700"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <button
                    onClick={() => {
                      handleSetActiveForm("post"); // ✅ Triggers URL change
                      setCreateDropdownOpen(false);
                    }}
                    className={`w-full px-4 py-3 text-left text-sm flex items-center gap-3 font-bold transition-all ${
                      isDarkMode
                        ? "hover:bg-gray-800 text-gray-200"
                        : "hover:bg-gray-50 text-[#04445F]"
                    }`}
                  >
                    <MessageSquare size={18} className="text-blue-500" />
                    Create Post
                  </button>
                  <button
                    onClick={() => {
                      handleSetActiveForm("event"); // ✅ Triggers URL change
                      setCreateDropdownOpen(false);
                    }}
                    className={`w-full px-4 py-3 text-left text-sm flex items-center gap-3 font-bold transition-all ${
                      isDarkMode
                        ? "hover:bg-gray-800 text-gray-200"
                        : "hover:bg-gray-50 text-[#04445F]"
                    }`}
                  >
                    <CalendarIcon size={18} className="text-green-500" />
                    Create Event
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* MIDDLE CONTENT PANEL */}
          <div
            className={`flex-1 p-3 sm:p-4 md:p-6 space-y-4 md:space-y-6 overflow-y-auto scrollbar-none ${middlePanelBg}`}
          >
            {/* STATS SUMMARY */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4">
              {/* Members Card */}
              <div
                className={`${cardBg} p-3 md:p-4 rounded-xl shadow-sm border flex items-center gap-3 md:gap-4 ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}
              >
                <div className="p-2 md:p-3 rounded-lg bg-purple-50 text-purple-600">
                  <Users size={18} className="md:w-5 md:h-5" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Total Members
                  </p>
                  <p
                    className={`text-lg md:text-xl font-black leading-none ${isDarkMode ? "text-white" : "text-gray-800"}`}
                  >
                    {memberCount.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Posts Card */}
              <div
                className={`${cardBg} p-3 md:p-4 rounded-xl shadow-sm border flex items-center gap-3 md:gap-4 ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}
              >
                <div className="p-2 md:p-3 rounded-lg bg-blue-50 text-blue-600">
                  <MessageSquare size={18} className="md:w-5 md:h-5" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Channel Posts
                  </p>
                  <p
                    className={`text-lg md:text-xl font-black leading-none ${isDarkMode ? "text-white" : "text-gray-800"}`}
                  >
                    {posts.length}
                  </p>
                </div>
              </div>

              {/* Events Card */}
              <div
                className={`${cardBg} p-3 md:p-4 rounded-xl shadow-sm border flex items-center gap-3 md:gap-4 ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}
              >
                <div className="p-2 md:p-3 rounded-lg bg-green-50 text-green-600">
                  <CalendarIcon size={18} className="md:w-5 md:h-5" />
                </div>
                <div>
                  <p className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                    Live Events
                  </p>
                  <p
                    className={`text-lg md:text-xl font-black leading-none ${isDarkMode ? "text-white" : "text-gray-800"}`}
                  >
                    {events.length}
                  </p>
                </div>
              </div>
            </div>

            {/* CREATION FORMS */}
            <AnimatePresence mode="wait">
              {activeForm === "post" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="z-10 relative"
                >
                  <CreatePost
                    isOpen={activeForm === "post"}
                    onSubmit={handleCreatePost}
                    onCancel={() => handleSetActiveForm(null)} // ✅ Updated to handle routing
                  />
                </motion.div>
              )}
              {activeForm === "event" && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="z-10 relative"
                >
                  <CreateEvent
                    isOpen={activeForm === "event"}
                    onSubmit={handleCreateEvent}
                    onCancel={() => handleSetActiveForm(null)} // ✅ Updated to handle routing
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* CHANNEL FEED */}
            <div className="space-y-4 pb-20">
              <AnimatePresence>
                {filteredPosts.map((post) => (
                  <motion.div
                    key={`post-${post.id}`} // ✅ Added prefix to resolve duplicate key error
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    layout
                  >
                    <EventPostCard {...post} />
                  </motion.div>
                ))}

                {filteredEvents.map((event) => (
                  <motion.div
                    key={`event-${event.id}`} // ✅ Added prefix to resolve duplicate key error
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    layout
                  >
                    <NewEventCard
                      {...event}
                      onDelete={(id) =>
                        setEvents(events.filter((e) => e.id !== id))
                      }
                      onPin={(id) =>
                        setEvents(
                          events.map((e) =>
                            e.id === id ? { ...e, pinned: !e.pinned } : e,
                          ),
                        )
                      }
                    />
                  </motion.div>
                ))}

                {filteredPosts.length === 0 && filteredEvents.length === 0 && (
                  <div
                    className={`flex flex-col items-center justify-center py-20 ${isDarkMode ? "text-gray-600" : "text-gray-300"}`}
                  >
                    <LayoutGrid size={48} className="mb-4 opacity-20" />
                    <p className="text-sm font-medium italic">
                      No posts or events found in this channel.
                    </p>
                  </div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* RIGHT PANEL */}
          <RightPanel
            logoSrc={communityLogo}
            onDateClick={(date) => console.log("Calendar date selected:", date)}
            isDarkMode={isDarkMode}
            isMobileOpen={isRightPanelOpen}
            onClose={() => setIsRightPanelOpen(false)}
            calendarType="admin"
          />
        </div>
      </div>
    </div>
  );
};

export default CommunityAdminDashboard;