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
  SearchX,
  Plus,
  LayoutGrid,
} from "lucide-react";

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

type JoinRequest = {
  id: number;
  name: string;
  email: string;
};

const CommunityAdminDashboard: React.FC = () => {
  const { isDarkMode } = useTheme();

  /* ---------- UI State ---------- */
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<"post" | "event" | null>(null);
  const [createDropdownOpen, setCreateDropdownOpen] = useState(false);

  /* ---------- Data State ---------- */
  const [searchText, setSearchText] = useState("");
  const [events, setEvents] = useState<Event[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  // CHANGED: Added setMemberCount to update the state
  const [memberCount, setMemberCount] = useState(0);
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([
    { id: 1, name: "John Doe", email: "john@gmail.com" },
    { id: 2, name: "Aisha Khan", email: "aisha@gmail.com" },
    { id: 3, name: "John Doe", email: "john@gmail.com" },
    { id: 4, name: "Aisha Khan", email: "aisha@gmail.com" },
    { id: 5, name: "John Doe", email: "john@gmail.com" },
    { id: 6, name: "Aisha Khan", email: "aisha@gmail.com" },
    { id: 7, name: "John Doe", email: "john@gmail.com" },
    { id: 8, name: "Aisha Khan", email: "aisha@gmail.com" },
    { id: 9, name: "John Doe", email: "john@gmail.com" },
    { id: 10, name: "Aisha Khan", email: "aisha@gmail.com" },
  ]);

  const createBtnRef = useRef<HTMLDivElement>(null);

  /* ---------- Theme Sync ---------- */
  const middlePanelBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";

  /* ---------- Handlers ---------- */
  // CHANGED: Increments memberCount when a request is accepted
  const handleAcceptRequest = (id: number) => {
    setJoinRequests((prev) => prev.filter((req) => req.id !== id));
    setMemberCount((prev) => prev + 1);
  };

  const handleRejectRequest = (id: number) => {
    setJoinRequests((prev) => prev.filter((req) => req.id !== id));
  };

  // Force re-render when joinRequests change
  useEffect(() => {
    // This ensures the component re-renders when joinRequests update
  }, [joinRequests, memberCount]);

  const handleCreatePost = (data: any) => {
    const newPost = {
      id: Date.now(),
      caption: data.caption,
      link: data.link,
      hashtags: data.hashtags,
      image: data.image ? URL.createObjectURL(data.image) : undefined,
    };
    setPosts([newPost, ...posts]);
    setActiveForm(null);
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
    setActiveForm(null);
  };

  /* ---------- Filter Logic ---------- */
  const filteredEvents = events.filter((e) =>
    e.title.toLowerCase().includes(searchText.toLowerCase()),
  );

  const filteredPosts = posts.filter((p) =>
    p.caption?.toLowerCase().includes(searchText.toLowerCase()),
  );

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
                      setActiveForm("post");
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
                      setActiveForm("event");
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
                  <CreatePostForm
                    onSubmit={handleCreatePost}
                    onCancel={() => setActiveForm(null)}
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
                  <CreateEventForm
                    onSubmit={handleCreateEvent}
                    onCancel={() => setActiveForm(null)}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* CHANNEL FEED */}
            <div className="space-y-4 pb-20">
              <AnimatePresence>
                {filteredPosts.map((post) => (
                  <motion.div
                    key={post.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    layout
                  >
                    <EventPostCard {...post} />
                  </motion.div>
                ))}

                {filteredEvents.map((event) => (
                  <motion.div
                    key={event.id}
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
