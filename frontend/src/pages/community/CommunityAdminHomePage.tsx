import React, { useState, useRef, useEffect, useMemo } from "react";
import CommunitySidebar from "../../components/community/CommunitySidebar";
import CommunityTopBar from "../../components/community/CommunityTopbar";
import CommunityRightPanel from "../../components/community/CommunityRightPanel";
import CreatePost from "../CreatePost";
import CreateEvent from "../CreateEvent";
import EventPostCard from "../../components/EventPostCard";
import NewEventCard from "../../components/NewEventCard";
import MembersRemove from "../../components/community/MembersRemove";
import CalendarEventModal from "../../components/community/CalendarEventModal";
import { useTheme } from "../../App";
import { AnimatePresence, motion } from "framer-motion";
import {
  MessageSquare,
  Calendar as CalendarIcon,
  LayoutGrid,
} from "lucide-react";
import { communityAPI } from "../../api/community.api";
import { joinRequestAPI } from "../../api/joinRequest.api";
import { calendarEventAPI } from "../../api/calendarEvent.api";
import { meetingAPI, Meeting } from "../../api/meeting.api";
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
  link?: string;
  label?: string;
  document_urls?: string[];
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

// ✅ Convert UTC date string to Colombo local date "YYYY-MM-DD"
const toColomboDate = (dateStr: string): string => {
  if (!dateStr) return "";
  return new Date(dateStr).toLocaleDateString("en-CA", { timeZone: "Asia/Colombo" });
};

const CommunityAdminDashboard: React.FC<{ previewCommunityId?: number }> = ({ previewCommunityId }) => {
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

  /* ---------- Calendar State ---------- */
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [selectedDateEvents, setSelectedDateEvents] = useState<any[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [calendarModalOpen, setCalendarModalOpen] = useState(false);
  const [calendarModalLoading, setCalendarModalLoading] = useState(false);
  const [currentCalendarYear, setCurrentCalendarYear] = useState(new Date().getFullYear());
  const [currentCalendarMonth, setCurrentCalendarMonth] = useState(new Date().getMonth() + 1);

  // ✅ Meeting state
  const [meetings, setMeetings] = useState<Meeting[]>([]);

  /* ---------- Data State ---------- */
  const userString = localStorage.getItem('user');
  const currentUser = userString ? JSON.parse(userString) : {};
  const isPreviewMode = typeof previewCommunityId === 'number';
  const currentCommunityId = currentUser.community_id || currentUser.communityId;
  const effectiveCommunityId = isPreviewMode ? previewCommunityId : currentCommunityId;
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
    if (isPreviewMode && form !== null) {
      alert("Main admin preview is read-only. Creating or editing content is disabled in this view.");
      return;
    }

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

  /* ---------- Fetch Dashboard Data ---------- */
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError("");

      const API_BASE_URL = '';

      const stats = await communityAPI.getStats(previewCommunityId);
      setMemberCount(stats.member_count);

      const feed = await communityAPI.getFeed(previewCommunityId, {
        type: activeTab === "all" ? "all" : activeTab === "posts" ? "posts" : "events",
      });

      const allCommunities = await communityAPI.getAll();
      const activeCommunity = allCommunities.find((c: any) => c.id === currentCommunityId);
      const communityName = activeCommunity ? activeCommunity.name : "Community";

      const transformedEvents = feed.events.map((e: any) => ({
        id: e.id,
        eventName: e.heading,
        description: e.description,
        eventDate: e.event_date,
        eventTime: e.event_time,
        location: e.location,
        category: e.category,
        image: e.image_urls?.[0] ? (e.image_urls[0].startsWith('http') ? e.image_urls[0] : `${API_BASE_URL}/${e.image_urls[0]}`) : undefined,
        document_urls: e.document_urls || [],
        communityName,
        isPublic: e.access_type === 'Public',
        createdAt: e.created_at,
      }));

      const transformedPosts = feed.posts.map((p: any) => ({
        id: p.id,
        heading: p.heading,
        description: p.caption,
        label: p.label,
        link: p.link,
        image: p.image_urls?.[0] ? (p.image_urls[0].startsWith('http') ? p.image_urls[0] : `${API_BASE_URL}/${p.image_urls[0]}`) : undefined,
        document_urls: p.document_urls || [],
        communityName,
        createdAt: p.created_at,
      }));

      setEvents(transformedEvents);
      setPosts(transformedPosts);

      const requests = await joinRequestAPI.getAll(previewCommunityId);
      setJoinRequests(requests);
    } catch (err: any) {
      console.error('Failed to fetch dashboard data:', err);
      setError(err.error || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [activeTab]);

  /* ---------- ✅ Fetch Meetings ---------- */
  const fetchMeetings = async () => {
    try {
      const data = await meetingAPI.getBooked();
      setMeetings(data);
    } catch (err) {
      console.error("Failed to fetch meetings:", err);
    }
  };

  /* ---------- Calendar API Calls ---------- */
  const fetchCalendarMonth = async (year: number, month: number) => {
    try {
      const response = await calendarEventAPI.getByMonth(year, month);
      setCalendarEvents(response.events);
    } catch (err) {
      console.error('Failed to fetch calendar events:', err);
    }
  };

  useEffect(() => {
    fetchCalendarMonth(currentCalendarYear, currentCalendarMonth);
    fetchMeetings(); // ✅ Fetch meetings on mount
  }, []);

  const handleCalendarMonthChange = (year: number, month: number) => {
    const apiMonth = month + 1;
    setCurrentCalendarYear(year);
    setCurrentCalendarMonth(apiMonth);
    fetchCalendarMonth(year, apiMonth);
  };

  // ✅ Merge calendar events + meeting events for calendar dots
  const mergedCalendarEvents = useMemo(() => {
    const meetingEvents = meetings.map(m => ({
      id: `meeting-${m.id}`,
      eventDate: toColomboDate(m.meeting_date),
      title: m.title || "Sponsorship Meeting",
      is_own_event: true,
      isMeeting: true,
    }));
    return [...calendarEvents, ...meetingEvents];
  }, [calendarEvents, meetings]);

  // ✅ Handle calendar date click — show both events and meetings
  const handleCalendarDateClick = async (date: Date) => {
    const iso = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

    // ✅ Check meetings first before opening modal
    const dayMeetings = meetings
      .filter(m => toColomboDate(m.meeting_date) === iso)
      .map(m => ({
        id: `meeting-${m.id}`,
        title: m.title || "Sponsorship Meeting",
        time: `${m.start_time?.slice(0, 5)} – ${m.end_time?.slice(0, 5)}`,
        sponsor_name: (m as any).sponsor_name || (m as any).company_name || "Sponsor",
        meet_link: m.meet_link,
        status: m.status,
        isMeeting: true as const,
      }));

    // ✅ Check if date has a dot (event in mergedCalendarEvents)
    const hasEvents = mergedCalendarEvents.some(e => (e.eventDate || e.date) === iso);

    // ✅ Only open modal if there are meetings or calendar events
    if (dayMeetings.length === 0 && !hasEvents) return;

    setSelectedDate(iso);
    setCalendarModalOpen(true);
    setCalendarModalLoading(true);
    try {
      const calEvents = await calendarEventAPI.getByDate(iso);
      setSelectedDateEvents([...dayMeetings, ...calEvents]);
    } catch (err) {
      console.error('Failed to fetch events for date:', err);
      setSelectedDateEvents([]);
    } finally {
      setCalendarModalLoading(false);
    }
  };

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

  const handleEditPost = (id: number) => { setEditingItem({ type: 'post', id }); handleSetActiveForm('post'); };
  const handleEditEvent = (id: number) => { setEditingItem({ type: 'event', id }); handleSetActiveForm('event'); };

  const handleDeletePost = async (id: number) => {
    if (isPreviewMode) {
      alert("Main admin preview is read-only. Deleting posts is disabled in this view.");
      return;
    }

    try {
      const token = localStorage.getItem('token') || currentUser?.token;
      await fetch(`/api/posts1/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await fetchDashboardData();
    } catch (err) {
      console.error("Failed to delete post:", err);
    }
  };

  const handleDeleteEvent = async (id: number) => {
    if (isPreviewMode) {
      alert("Main admin preview is read-only. Deleting events is disabled in this view.");
      return;
    }

    try {
      const token = localStorage.getItem('token') || currentUser?.token;
      await fetch(`/api/events1/${id}`, {
        method: "DELETE",
        headers: { 'Authorization': `Bearer ${token}` }
      });
      await fetchDashboardData();
      fetchCalendarMonth(currentCalendarYear, currentCalendarMonth);
    } catch (err) {
      console.error("Failed to delete event:", err);
    }
  };

  /* ---------- Filter Logic ---------- */
  const filteredEvents = events.filter((e) =>
    (e.eventName ?? '').toLowerCase().includes(searchText.toLowerCase())
  );
  const filteredPosts = posts.filter((p) =>
    (p.heading ?? '').toLowerCase().includes(searchText.toLowerCase())
  );

  const currentPost = editingItem?.type === 'post' ? posts.find(p => p.id === editingItem.id) : null;
  const currentEvent = editingItem?.type === 'event' ? events.find(e => e.id === editingItem.id) : null;

  const getFilteredFeed = () => {
    const allFeed = [
      ...filteredPosts.map(post => ({ ...post, type: 'post' as const })),
      ...filteredEvents.map(event => ({ ...event, type: 'event' as const })),
    ].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

    if (activeTab === "posts") return allFeed.filter(item => item.type === 'post');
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
          disableJoinRequestActions={isPreviewMode}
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
                      { key: "all", label: "All Activity", icon: <LayoutGrid size={14} />, count: null },
                      { key: "posts", label: "Posts", icon: <MessageSquare size={14} />, count: posts.length },
                      { key: "events", label: "Events", icon: <CalendarIcon size={14} />, count: events.length },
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

                    <div className="ml-auto">
                      <MembersRemove
                        memberCount={memberCount}
                        onMemberRemoved={(newCount) => setMemberCount(newCount)}
                        previewCommunityId={previewCommunityId}
                        allowRemove={!isPreviewMode}
                      />
                    </div>
                  </div>
                </div>

                {/* FEED */}
                <div className={`p-4 space-y-3 ${isDarkMode ? "bg-gray-900" : "bg-white"}`}>
                  <AnimatePresence>{renderFeedContent()}</AnimatePresence>
                </div>

              </div>
            </div>
            <div className="h-10" />
          </div>

          {/* ✅ Pass merged calendar events (community events + meetings) */}
          <CommunityRightPanel
            isDarkMode={isDarkMode}
            isMobileOpen={isRightPanelOpen}
            onClose={() => setIsRightPanelOpen(false)}
            calendarEvents={mergedCalendarEvents}
            onDateClick={handleCalendarDateClick}
            onMonthChange={handleCalendarMonthChange}
          />
        </div>
      </div>

      {/* MODALS */}
      <AnimatePresence>
        {activeForm === "post" && (
          <CreatePost
            onSubmit={async () => {
              await fetchDashboardData();
              handleSetActiveForm(null);
            }}
            onCancel={() => handleSetActiveForm(null)}
            isOpen={activeForm === "post"}
            communityId={effectiveCommunityId}
            initialData={currentPost ? {
              id: currentPost.id,
              caption: currentPost.description,
              label: currentPost.label,
              link: currentPost.link,
              heading: currentPost.heading,
            } : undefined}
          />
        )}
        {activeForm === "event" && (
          <CreateEvent
            onSubmit={async () => {
              await fetchDashboardData();
              await fetchCalendarMonth(currentCalendarYear, currentCalendarMonth);
              handleSetActiveForm(null);
            }}
            onCancel={() => handleSetActiveForm(null)}
            isOpen={activeForm === "event"}
            communityId={effectiveCommunityId}
            initialData={currentEvent ? {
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

      {/* ✅ Calendar Modal — shows both events and meetings */}
      <AnimatePresence>
        {calendarModalOpen && selectedDate && (
          <CalendarEventModal
            date={selectedDate}
            events={selectedDateEvents}
            loading={calendarModalLoading}
            isDarkMode={isDarkMode}
            onClose={() => {
              setCalendarModalOpen(false);
              setSelectedDate(null);
              setSelectedDateEvents([]);
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

export default CommunityAdminDashboard;