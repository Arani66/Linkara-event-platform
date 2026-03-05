import React, { useState, useRef, useEffect } from "react";
import CommunitySidebar from "../../components/community/CommunitySidebar";
import CommunityTopBar from "../../components/community/CommunityTopbar";
<<<<<<< HEAD
import RightPanel from "../../components/RightPanel";
import CreateEvent from "../CreateEvent";
import CreatePost from "../CreatePost";
=======
import CommunityRightPanel from "../../components/community/CommunityRightPanel";
import CreatePostForm from "../../components/CreatePostForm";
import CreateEventForm from "../../components/CreateEventForm";
>>>>>>> main
import EventPostCard from "../../components/EventPostCard";
import NewEventCard from "../../components/NewEventCard";
import MembersRemove from "../../components/community/MembersRemove";
import { useTheme } from "../../App";
import { AnimatePresence, motion } from "framer-motion";
import {
  MessageSquare,
  Calendar as CalendarIcon,
  LayoutGrid,
} from "lucide-react";
import { communityAPI } from "../../api/community.api";
import { joinRequestAPI } from "../../api/joinRequest.api";
import { useNavigate, useLocation } from "react-router-dom";

/* ---------- Types ---------- */
type Event = {
  id: number;
  eventName: string;
  description: string;
  image?: string;
  isPublic: boolean;
  createdAt?: string;
  eventDate?: string;   
  eventTime?: string;   
  location?: string;    
  category?: string;
};

type Post = {
  id: number;
  heading: string;
  description: string;
  image?: string;
  createdAt?: string;
  label?: string;       
  link?: string;        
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
  console.log("PATH:", location.pathname);
  console.log("ACTIVE FORM:", activeForm);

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
  const tabNavBg = isDarkMode ? "bg-gray-900" : "bg-[#04445F]";
  const activeTabStyle = isDarkMode ? "bg-gray-700 text-blue-400" : "bg-white text-[#04445F]";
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
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      // 1️⃣ Fetch community stats
      const stats = await communityAPI.getStats();
      setMemberCount(stats.member_count);
      console.log("Stats:", stats);

      // 2️⃣ Fetch community feed (events + posts)
      const feed = await communityAPI.getFeed(undefined, {
        // optional: server-side filtering based on activeTab
        type: activeTab === "all" ? "all" : activeTab === "posts" ? "posts" : "events",
      });
      console.log("Raw feed response:", JSON.stringify(feed));
      console.log("Posts:", feed.posts);
      console.log("Events:", feed.events);

      const API_BASE_URL = 'http://localhost:5001'; // use your base URL

      // 3️⃣ Transform events
      const transformedEvents = feed.events.map((e: any) => ({
         id: e.id,
         eventName: e.heading, 
         description: e.description,
         eventDate: e.event_date,   // ✅ new
         eventTime: e.event_time,   // ✅ new
         location: e.location,      // ✅ new
         gcategory: e.category, 
         image: e.image_urls?.[0] ? `${API_BASE_URL}/${e.image_urls[0]}` : undefined,
         isPublic: e.access_type === 'Public',        // ✅ convert string → boolean
         createdAt: e.created_at,
      }));

      // 4️⃣ Transform posts
      const transformedPosts = feed.posts.map((p: any) => ({
        id: p.id,
        heading: p.caption,
        description:  p.caption,
        image: p.image_urls?.[0] ? `${API_BASE_URL}/${p.image_urls[0]}` : undefined,
        createdAt: p.created_at,
      }));
      console.log("Transformed Posts:", transformedPosts);
      console.log("Transformed Events:", transformedEvents);

      setEvents(transformedEvents);
      setPosts(transformedPosts);

      console.log("Posts state after set:", posts);
      console.log("Events state after set:", events);

      // 5️⃣ Fetch join requests
      const requests = await joinRequestAPI.getAll();
      setJoinRequests(requests);
    } catch (err: any) {
      console.error('Failed to fetch dashboard data:', err);
      setError(err.error || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  /* ---------- API Integration ---------- */
  useEffect(() => {
<<<<<<< HEAD
  

  fetchDashboardData();
}, [activeTab]); // <--- add activeTab as dependency if using type filter server-side
=======
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError("");
        const API_BASE_URL = 'http://localhost:5001';

        const stats = await communityAPI.getStats();
        setMemberCount(stats.member_count);

        const feed = await communityAPI.getFeed();

        setEvents(feed.events.map((e: any) => ({
          id: e.id,
          eventName: e.title,
          description: e.description,
          image: e.image_url ? `${API_BASE_URL}${e.image_url}` : undefined,
          isPublic: e.is_public,
          createdAt: e.created_at,
        })));

        setPosts(feed.posts.map((p: any) => ({
          id: p.id,
          heading: p.caption,
          description: p.description || p.caption,
          image: p.image_url ? `${API_BASE_URL}${p.image_url}` : undefined,
          createdAt: p.created_at,
        })));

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
>>>>>>> main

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

<<<<<<< HEAD
  
=======
  const handleCreatePost = async (data: any) => {
    try {
      const API_BASE_URL = 'http://localhost:5001';
      if (editingItem && editingItem.type === 'post') {
        const response = await postAPI.update(editingItem.id, {
          caption: data.heading,
          description: data.description,
          image: data.image,
        });
        setPosts(posts.map(p => p.id === editingItem.id ? {
          id: response.id,
          heading: response.caption,
          description: response.description || response.caption,
          image: response.image_url ? `${API_BASE_URL}${response.image_url}` : undefined,
          createdAt: response.created_at,
        } : p));
      } else {
        const response = await postAPI.create({
          caption: data.heading,
          description: data.description,
          image: data.image,
        });
        setPosts([{
          id: response.id,
          heading: response.caption,
          description: response.description || response.caption,
          image: response.image_url ? `${API_BASE_URL}${response.image_url}` : undefined,
          createdAt: response.created_at,
        }, ...posts]);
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
        setEvents(events.map(e => e.id === editingItem.id ? {
          id: response.id,
          eventName: response.title,
          description: response.description,
          isPublic: response.is_public,
          image: response.image_url ? `${API_BASE_URL}${response.image_url}` : undefined,
          createdAt: response.created_at,
        } : e));
      } else {
        const response = await eventAPI.create(eventData);
        setEvents([{
          id: response.id,
          eventName: response.title,
          description: response.description,
          isPublic: response.is_public,
          image: response.image_url ? `${API_BASE_URL}${response.image_url}` : undefined,
          createdAt: response.created_at,
        }, ...events]);
      }
      handleSetActiveForm(null);
    } catch (err: any) {
      alert(err.response?.data?.error || err.message || 'Failed to save event');
    }
  };
>>>>>>> main

  const handleEditPost  = (id: number) => { setEditingItem({ type: 'post', id }); handleSetActiveForm('post'); };
  const handleEditEvent = (id: number) => { setEditingItem({ type: 'event', id }); handleSetActiveForm('event'); };

  const handleDeletePost = async (id: number) => {
<<<<<<< HEAD
  try {
    await fetch(`http://localhost:5001/api/posts1/${id}`, { method: "DELETE" });
    await fetchDashboardData(); // ✅ refresh feed
  } catch (err) {
    console.error("Failed to delete post:", err);
  }
  };

  const handleDeleteEvent = async (id: number) => {
    try {
      await fetch(`http://localhost:5001/api/events1/${id}`, { method: "DELETE" });
      await fetchDashboardData(); // ✅ refresh feed
    } catch (err) {
      console.error("Failed to delete event:", err);
    }
=======
    if (!confirm('Are you sure you want to delete this post?')) return;
    try { await postAPI.delete(id); setPosts(posts.filter(p => p.id !== id)); }
    catch (err: any) { alert(err.error || 'Failed to delete post'); }
  };

  const handleDeleteEvent = async (id: number) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try { await eventAPI.delete(id); setEvents(events.filter(e => e.id !== id)); }
    catch (err: any) { alert(err.error || 'Failed to delete event'); }
>>>>>>> main
  };

  

  

  /* ---------- Filter Logic ---------- */
<<<<<<< HEAD
  const filteredEvents = events.filter((e) =>
  (e.eventName ?? '').toLowerCase().includes(searchText.toLowerCase())
);

const filteredPosts = posts.filter((p) =>
  (p.heading ?? '').toLowerCase().includes(searchText.toLowerCase())
);
=======
  const filteredEvents = events.filter(e => e.eventName.toLowerCase().includes(searchText.toLowerCase()));
  const filteredPosts  = posts.filter(p => p.heading.toLowerCase().includes(searchText.toLowerCase()));
>>>>>>> main

  const currentPost  = editingItem?.type === 'post'  ? posts.find(p => p.id === editingItem.id)  : null;
  const currentEvent = editingItem?.type === 'event' ? events.find(e => e.id === editingItem.id) : null;

  const getFilteredFeed = () => {
    const allFeed = [
      ...filteredPosts.map(post => ({ ...post, type: 'post' as const })),
      ...filteredEvents.map(event => ({ ...event, type: 'event' as const })),
    ].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    if (activeTab === "posts")  return allFeed.filter(item => item.type === 'post');
    if (activeTab === "events") return allFeed.filter(item => item.type === 'event');
    return allFeed;
  };

  /* ---------- Feed renderer ---------- */
  const renderFeedContent = () => {
    if (loading) {
      return (
        <div className="flex flex-col items-center justify-center py-24">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#04445F] mb-4" />
          <p className={`text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
            Loading dashboard...
          </p>
        </div>
      );
    }

    if (error) {
      return (
        <div className="flex flex-col items-center justify-center py-24 text-red-500">
          <p className="text-base font-bold mb-1">Failed to load</p>
          <p className="text-xs mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600"
          >
            Retry
          </button>
        </div>
      );
    }

    const feed = getFilteredFeed();

    if (feed.length === 0) {
      return (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className={`flex flex-col items-center justify-center py-20 ${isDarkMode ? "text-gray-600" : "text-gray-300"}`}
        >
          <LayoutGrid size={48} className="mb-4 opacity-20" />
          <p className="text-sm font-medium italic">
            {activeTab === "posts" ? "No posts found" : activeTab === "events" ? "No events found" : "No activity found"}
          </p>
        </motion.div>
      );
    }

    return (
      <>
        {feed.map((item) => (
          <motion.div
            key={`${item.type}-${item.id}`}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            layout
          >
            {item.type === 'post' ? (
              <EventPostCard {...item} onEdit={() => handleEditPost(item.id)} onDelete={() => handleDeletePost(item.id)} />
            ) : (
              <NewEventCard {...item} onEdit={() => handleEditEvent(item.id)} onDelete={() => handleDeleteEvent(item.id)} />
            )}
          </motion.div>
        ))}
      </>
    );
  };

  /* ---------- Main Render ---------- */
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
          setIsRightPanelOpen={() => setIsRightPanelOpen(true)}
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
                  className={`absolute right-4 md:right-10 lg:right-72 top-2 w-52 rounded-xl shadow-xl border z-40 overflow-hidden ${
                    isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
                  }`}
                >
                  <button
                    onClick={() => { setEditingItem(null); handleSetActiveForm("post"); setCreateDropdownOpen(false); }}
                    className={`w-full px-4 py-3 text-left text-sm flex items-center gap-3 font-bold transition-all ${
                      isDarkMode ? "hover:bg-gray-800 text-gray-200" : "hover:bg-gray-50 text-[#04445F]"
                    }`}
                  >
                    <MessageSquare size={18} className="text-blue-500" /> Create Post
                  </button>
                  <button
                    onClick={() => { setEditingItem(null); handleSetActiveForm("event"); setCreateDropdownOpen(false); }}
                    className={`w-full px-4 py-3 text-left text-sm flex items-center gap-3 font-bold transition-all ${
                      isDarkMode ? "hover:bg-gray-800 text-gray-200" : "hover:bg-gray-50 text-[#04445F]"
                    }`}
                  >
                    <CalendarIcon size={18} className="text-green-500" /> Create Event
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* MIDDLE CONTENT */}
          <div className={`flex-1 overflow-y-auto scrollbar-none ${middlePanelBg}`}>
            <div className="max-w-[680px] mx-auto px-4 py-5">
              <div className={`rounded-2xl overflow-hidden border ${
                isDarkMode ? "border-gray-700 bg-gray-900" : "border-gray-200 bg-white"
              } shadow-sm`}>

                {/* TAB NAV */}
                <div className={`${tabNavBg} px-3 py-2.5 rounded-t-2xl`}>
                  <div className="flex items-center gap-1">
                    {([
                      { key: "all",    label: "All Activity", icon: <LayoutGrid size={14} />,    count: null },
                      { key: "posts",  label: "Posts",        icon: <MessageSquare size={14} />, count: posts.length },
                      { key: "events", label: "Events",       icon: <CalendarIcon size={14} />,  count: events.length },
                    ] as const).map(tab => (
                      <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key as FeedTab)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
                          activeTab === tab.key ? activeTabStyle : inactiveTabStyle
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                        {tab.count !== null && (
                          <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
                            activeTab === tab.key ? "bg-[#04445F] text-white" : isDarkMode ? "bg-gray-700 text-gray-300" : "bg-white/20 text-white"
                          }`}>
                            {tab.count}
                          </span>
                        )}
                      </button>
                    ))}

                    {/*  Members pill replaced with MembersRemove component */}
                    <div className="ml-auto">
                      <MembersRemove 
                        memberCount={memberCount} 
                        onMemberRemoved={() => setMemberCount((prev) => Math.max(0, prev - 1))} 
                    />
                    </div>
                  </div>
                </div>

                {/* FEED */}
                <div className={`p-4 space-y-3 ${isDarkMode ? "bg-gray-900" : "bg-white"}`}>
<<<<<<< HEAD
                  <AnimatePresence>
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
=======
                  <AnimatePresence>{renderFeedContent()}</AnimatePresence>
>>>>>>> main
                </div>

              </div>
            </div>
            <div className="h-10" />
          </div>

          <CommunityRightPanel
            isDarkMode={isDarkMode}
            isMobileOpen={isRightPanelOpen}
            onClose={() => setIsRightPanelOpen(false)}
            onDateClick={(date) => console.log("Calendar date selected:", date)}
          />
        </div>
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {activeForm === "post" && (
<<<<<<< HEAD
         
              <CreatePost
                onSubmit={async () => {
                await fetchDashboardData(); // refresh feed
                handleSetActiveForm(null);  // close modal
                }}
=======
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => handleSetActiveForm(null)} className="absolute inset-0 bg-black/40 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()} className="relative z-10">
              <CreatePostForm
                onSubmit={handleCreatePost}
>>>>>>> main
                onCancel={() => handleSetActiveForm(null)}
                isOpen={activeForm === "post"}
                initialData={currentPost ? {          // ✅ pass existing post data
                  id: currentPost.id,
                  caption: currentPost.heading,
                  label: currentPost.label,
                  link: currentPost.link,
                } : undefined}
               
              />
           
        )}
        {activeForm === "event" && (
<<<<<<< HEAD
         
              <CreateEvent
                onSubmit={async () => {
                await fetchDashboardData(); // refresh feed
                handleSetActiveForm(null);  // close modal
                }}
=======
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 overflow-hidden">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => handleSetActiveForm(null)} className="absolute inset-0 bg-black/40 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }} onClick={e => e.stopPropagation()} className="relative z-10">
              <CreateEventForm
                onSubmit={handleCreateEvent}
>>>>>>> main
                onCancel={() => handleSetActiveForm(null)}
                isOpen={activeForm === "event"}
                initialData={currentEvent ? {         // ✅ pass existing event data
                id: currentEvent.id,
                heading: currentEvent.eventName,
                event_date: currentEvent.eventDate,
                event_time: currentEvent.eventTime,
                location: currentEvent.location,
                access_type: currentEvent.isPublic ? 'Public' : 'Private',
                category: currentEvent.category,
                description: currentEvent.description,
              } : undefined}
                
              />
            
        )}
      </AnimatePresence>
    </div>
  );
};

export default CommunityAdminDashboard;