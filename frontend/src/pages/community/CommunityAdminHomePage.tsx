import React, { useState, useRef, useEffect } from "react";
import CommunitySidebar from "../../components/community/CommunitySidebar";
import CommunityTopBar from "../../components/community/CommunityTopbar";
import RightPanel from "../../components/RightPanel";
import CreatePostForm from "../../components/CreatePostForm";
import CreateEventForm from "../../components/CreateEventForm";
import EventPostCard from "../../components/EventPostCard";
import NewEventCard from "../../components/NewEventCard";
import communityLogo from "../../assets/IEEE-Logo.png";
import { useTheme } from "../../App";
import { AnimatePresence, motion } from "framer-motion";
import {
  Users,
  MessageSquare,
  Calendar as CalendarIcon,
  LayoutGrid,
} from "lucide-react";
import { communityAPI } from "../../api/community.api";
import { joinRequestAPI } from "../../api/joinRequest.api";
import { eventAPI } from "../../api/event.api";
import { postAPI } from "../../api/post.api";
import { useNavigate, useLocation } from "react-router-dom";

/* ---------- Types ---------- */
type Event = {
  id: number;
  eventName: string;
  description: string;
  image?: string;
  isPublic: boolean;
  createdAt?: string;
};

type Post = {
  id: number;
  heading: string;
  description: string;
  image?: string;
  createdAt?: string;
};

type JoinRequest = {
  id: number;
  name: string;
  email: string;
};

type FeedTab = "posts" | "events" | "all";

const CommunityAdminDashboard: React.FC = () => {
  const { isDarkMode } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  /* ---------- UI State ---------- */
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<"post" | "event" | null>(null);
  const [createDropdownOpen, setCreateDropdownOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<{ type: 'post' | 'event', id: number } | null>(null);
  const [activeTab, setActiveTab] = useState<FeedTab>("all");

  /* ---------- Data State ---------- */
  const [searchText, setSearchText] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [memberCount, setMemberCount] = useState(0);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const createBtnRef = useRef<HTMLDivElement>(null);

  /* ---------- Theme ---------- */
  const middlePanelBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";

  // Tab nav background: teal in light mode, dark gray in dark mode
  const tabNavBg = isDarkMode ? "bg-gray-900" : "bg-[#04445F]";

  // Active tab: white bg with teal text in light, blue-tinted in dark
  const activeTabStyle = isDarkMode
    ? "bg-gray-700 text-blue-400"
    : "bg-white text-[#04445F]";

  // Inactive tab: transparent with white text in light, gray text in dark
  const inactiveTabStyle = isDarkMode
    ? "text-gray-400 hover:bg-gray-800"
    : "text-white/70 hover:text-white hover:bg-white/10";

  /* ---------- Routing Logic ---------- */
  useEffect(() => {
    if (location.pathname.endsWith("/create-post")) {
      setActiveForm("post");
    } else if (location.pathname.endsWith("/create-event")) {
      setActiveForm("event");
    } else {
      setActiveForm(null);
    }
  }, [location.pathname]);

  const handleSetActiveForm = (form: "post" | "event" | null) => {
    setActiveForm(form);
    if (form === "post") {
      navigate("/communityadmin/home/create-post");
    } else if (form === "event") {
      navigate("/communityadmin/home/create-event");
    } else {
      navigate("/communityadmin/home");
      setEditingItem(null);
    }
  };

  /* ---------- API INTEGRATION ---------- */
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");

        const stats = await communityAPI.getStats();
        setMemberCount(stats.member_count);

        const feed = await communityAPI.getFeed();
        const API_BASE_URL = 'http://localhost:5001';

        const transformedEvents = feed.events.map((e: any) => ({
          id: e.id,
          eventName: e.title,
          description: e.description,
          image: e.image_url ? `${API_BASE_URL}${e.image_url}` : undefined,
          isPublic: e.is_public,
          createdAt: e.created_at,
        }));

        const transformedPosts = feed.posts.map((p: any) => ({
          id: p.id,
          heading: p.caption,
          description: p.description || p.caption,
          image: p.image_url ? `${API_BASE_URL}${p.image_url}` : undefined,
          createdAt: p.created_at,
        }));

        setEvents(transformedEvents);
        setPosts(transformedPosts);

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
  const handleAcceptRequest = async (id: number) => {
    try {
      await joinRequestAPI.accept(id);
      setJoinRequests((prev) => prev.filter((req) => req.id !== id));
      setMemberCount((prev) => prev + 1);
    } catch (err: any) {
      alert(err.error || 'Failed to accept request');
    }
  };

  const handleRejectRequest = async (id: number) => {
    try {
      await joinRequestAPI.reject(id);
      setJoinRequests((prev) => prev.filter((req) => req.id !== id));
    } catch (err: any) {
      alert(err.error || 'Failed to reject request');
    }
  };

  const handleCreatePost = async (data: any) => {
    try {
      const API_BASE_URL = 'http://localhost:5001';
      if (editingItem && editingItem.type === 'post') {
        const response = await postAPI.update(editingItem.id, {
          caption: data.heading,
          description: data.description,
          image: data.image,
        });
        setPosts(posts.map(p =>
          p.id === editingItem.id
            ? {
                id: response.id,
                heading: response.caption,
                description: response.description || response.caption,
                image: response.image_url ? `${API_BASE_URL}${response.image_url}` : undefined,
                createdAt: response.created_at,
              }
            : p
        ));
      } else {
        const response = await postAPI.create({
          caption: data.heading,
          description: data.description,
          image: data.image,
        });
        const newPost: Post = {
          id: response.id,
          heading: response.caption,
          description: response.description || response.caption,
          image: response.image_url ? `${API_BASE_URL}${response.image_url}` : undefined,
          createdAt: response.created_at,
        };
        setPosts([newPost, ...posts]);
      }
      handleSetActiveForm(null);
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || 'Failed to save post');
    }
  };

  const handleCreateEvent = async (data: any) => {
    try {
      const API_BASE_URL = 'http://localhost:5001';
      const eventData = {
        title: data.eventName,
        description: data.description,
        is_public: data.isPublic,
        image: data.image,
      };
      if (editingItem && editingItem.type === 'event') {
        const response = await eventAPI.update(editingItem.id, eventData);
        setEvents(events.map(e =>
          e.id === editingItem.id
            ? {
                id: response.id,
                eventName: response.title,
                description: response.description,
                isPublic: response.is_public,
                image: response.image_url ? `${API_BASE_URL}${response.image_url}` : undefined,
                createdAt: response.created_at,
              }
            : e
        ));
      } else {
        const response = await eventAPI.create(eventData);
        const newEvent: Event = {
          id: response.id,
          eventName: response.title,
          description: response.description,
          isPublic: response.is_public,
          image: response.image_url ? `${API_BASE_URL}${response.image_url}` : undefined,
          createdAt: response.created_at,
        };
        setEvents([newEvent, ...events]);
      }
      handleSetActiveForm(null);
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || 'Failed to save event');
    }
  };

  const handleEditPost = (id: number) => {
    setEditingItem({ type: 'post', id });
    handleSetActiveForm('post');
  };

  const handleEditEvent = (id: number) => {
    setEditingItem({ type: 'event', id });
    handleSetActiveForm('event');
  };

  const handleDeletePost = async (id: number) => {
    if (!confirm('Are you sure you want to delete this post?')) return;
    try {
      await postAPI.delete(id);
      setPosts(posts.filter((p) => p.id !== id));
    } catch (err: any) {
      alert(err.error || 'Failed to delete post');
    }
  };

  const handleDeleteEvent = async (id: number) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      await eventAPI.delete(id);
      setEvents(events.filter((e) => e.id !== id));
    } catch (err: any) {
      alert(err.error || 'Failed to delete event');
    }
  };

  /* ---------- Filter Logic ---------- */
  const filteredEvents = events.filter((e) =>
    e.eventName.toLowerCase().includes(searchText.toLowerCase()),
  );
  const filteredPosts = posts.filter((p) =>
    p.heading.toLowerCase().includes(searchText.toLowerCase()),
  );

  const currentPost = editingItem && editingItem.type === 'post'
    ? posts.find(p => p.id === editingItem.id)
    : null;
  const currentEvent = editingItem && editingItem.type === 'event'
    ? events.find(e => e.id === editingItem.id)
    : null;

  const getFilteredFeed = () => {
    const allFeed = [
      ...filteredPosts.map(post => ({ ...post, type: 'post' as const })),
      ...filteredEvents.map(event => ({ ...event, type: 'event' as const })),
    ].sort((a, b) => {
      const timeA = new Date(a.createdAt || 0).getTime();
      const timeB = new Date(b.createdAt || 0).getTime();
      return timeB - timeA;
    });

    if (activeTab === "posts") return allFeed.filter(item => item.type === 'post');
    if (activeTab === "events") return allFeed.filter(item => item.type === 'event');
    return allFeed;
  };

  if (loading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <CommunitySidebar isMobileOpen={isSidebarOpen} onMobileClose={() => setIsSidebarOpen(false)} />
        <div className="flex-1 flex items-center justify-center">
          <div className={`text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#04445F] mx-auto mb-4"></div>
            <p className="text-sm font-medium">Loading dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen overflow-hidden">
        <CommunitySidebar isMobileOpen={isSidebarOpen} onMobileClose={() => setIsSidebarOpen(false)} />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center text-red-500">
            <p className="text-lg font-bold mb-2">Error Loading Dashboard</p>
            <p className="text-sm">{error}</p>
            <button onClick={() => window.location.reload()} className="mt-4 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600">
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <CommunitySidebar isMobileOpen={isSidebarOpen} onMobileClose={() => setIsSidebarOpen(false)} />

      <div className="flex-1 flex flex-col min-w-0">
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
          {/* Create Dropdown */}
          <AnimatePresence>
            {createDropdownOpen && (
              <>
                <div className="fixed inset-0 z-30" onClick={() => setCreateDropdownOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute right-4 md:right-10 lg:right-72 top-2 w-52 rounded-xl shadow-xl border z-40 overflow-hidden ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}
                >
                  <button
                    onClick={() => {
                      setEditingItem(null);
                      handleSetActiveForm("post");
                      setCreateDropdownOpen(false);
                    }}
                    className={`w-full px-4 py-3 text-left text-sm flex items-center gap-3 font-bold transition-all ${isDarkMode ? "hover:bg-gray-800 text-gray-200" : "hover:bg-gray-50 text-[#04445F]"}`}
                  >
                    <MessageSquare size={18} className="text-blue-500" />
                    Create Post
                  </button>
                  <button
                    onClick={() => {
                      setEditingItem(null);
                      handleSetActiveForm("event");
                      setCreateDropdownOpen(false);
                    }}
                    className={`w-full px-4 py-3 text-left text-sm flex items-center gap-3 font-bold transition-all ${isDarkMode ? "hover:bg-gray-800 text-gray-200" : "hover:bg-gray-50 text-[#04445F]"}`}
                  >
                    <CalendarIcon size={18} className="text-green-500" />
                    Create Event
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* ✅ MIDDLE CONTENT PANEL — scrollable, centered */}
          <div className={`flex-1 overflow-y-auto scrollbar-none ${middlePanelBg}`}>
            {/* Centered narrow feed container */}
            <div className="max-w-[680px] mx-auto px-4 py-5">

              {/* ✅ OUTER CARD — thin border wrapping tabs + feed */}
              <div className={`rounded-2xl overflow-hidden border ${
                isDarkMode
                  ? "border-gray-700 bg-gray-900"
                  : "border-gray-200 bg-white"
              } shadow-sm`}>

                {/* ✅ TAB NAVIGATION — LinkedIn-style pills on teal background */}
                <div className={`${tabNavBg} px-3 py-2.5 rounded-t-2xl`}>
                  <div className="flex items-center gap-1">
                    {/* All Activity */}
                    <button
                      onClick={() => setActiveTab("all")}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                        activeTab === "all" ? activeTabStyle : inactiveTabStyle
                      }`}
                    >
                      <LayoutGrid size={14} />
                      <span>All Activity</span>
                    </button>

                    {/* Posts */}
                    <button
                      onClick={() => setActiveTab("posts")}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                        activeTab === "posts" ? activeTabStyle : inactiveTabStyle
                      }`}
                    >
                      <MessageSquare size={14} />
                      <span>Posts</span>
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                        activeTab === "posts"
                          ? "bg-[#04445F] text-white"
                          : isDarkMode
                            ? "bg-gray-700 text-gray-300"
                            : "bg-white/20 text-white"
                      }`}>
                        {posts.length}
                      </span>
                    </button>

                    {/* Events */}
                    <button
                      onClick={() => setActiveTab("events")}
                      className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                        activeTab === "events" ? activeTabStyle : inactiveTabStyle
                      }`}
                    >
                      <CalendarIcon size={14} />
                      <span>Events</span>
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                        activeTab === "events"
                          ? "bg-[#04445F] text-white"
                          : isDarkMode
                            ? "bg-gray-700 text-gray-300"
                            : "bg-white/20 text-white"
                      }`}>
                        {events.length}
                      </span>
                    </button>

                    {/* Members (non-clickable stat) */}
                    <div className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold ml-auto ${
                      isDarkMode ? "text-gray-400" : "text-white/70"
                    }`}>
                      <Users size={14} />
                      <span>Members</span>
                      <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                        isDarkMode ? "bg-gray-700 text-gray-300" : "bg-white/20 text-white"
                      }`}>
                        {memberCount}
                      </span>
                    </div>
                  </div>
                </div>

                {/* ✅ FEED CONTENT — each card has a thin border */}
                <div className={`p-4 space-y-3 ${isDarkMode ? "bg-gray-900" : "bg-white"}`}>
                  <AnimatePresence mode="wait">
                    {(() => {
                      const feed = getFilteredFeed();
                      return feed.length > 0 ? (
                        feed.map((item) => (
                          <motion.div
                            key={`${item.type}-${item.id}`}
                            initial={{ opacity: 0, y: 16 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -16 }}
                            layout
                          >
                            {item.type === 'post' ? (
                              <EventPostCard
                                {...item}
                                onEdit={() => handleEditPost(item.id)}
                                onDelete={() => handleDeletePost(item.id)}
                              />
                            ) : (
                              <NewEventCard
                                {...item}
                                onEdit={() => handleEditEvent(item.id)}
                                onDelete={() => handleDeleteEvent(item.id)}
                              />
                            )}
                          </motion.div>
                        ))
                      ) : (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className={`flex flex-col items-center justify-center py-20 ${
                            isDarkMode ? "text-gray-600" : "text-gray-300"
                          }`}
                        >
                          <LayoutGrid size={48} className="mb-4 opacity-20" />
                          <p className="text-sm font-medium italic">
                            {activeTab === "posts" && "No posts found"}
                            {activeTab === "events" && "No events found"}
                            {activeTab === "all" && "No activity found"}
                          </p>
                        </motion.div>
                      );
                    })()}
                  </AnimatePresence>
                </div>

              </div>
            </div>

            <div className="h-10"></div>
          </div>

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

      {/* ✅ MODALS */}
      <AnimatePresence>
        {activeForm === "post" && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => handleSetActiveForm(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10"
            >
              <CreatePostForm
                onSubmit={handleCreatePost}
                onCancel={() => handleSetActiveForm(null)}
                initialData={currentPost ? { heading: currentPost.heading, description: currentPost.description } : undefined}
              />
            </motion.div>
          </div>
        )}

        {activeForm === "event" && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => handleSetActiveForm(null)}
              className="absolute inset-0 bg-black/40 backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative z-10"
            >
              <CreateEventForm
                onSubmit={handleCreateEvent}
                onCancel={() => handleSetActiveForm(null)}
                initialData={currentEvent ? { eventName: currentEvent.eventName, description: currentEvent.description, isPublic: currentEvent.isPublic } : undefined}
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default CommunityAdminDashboard;