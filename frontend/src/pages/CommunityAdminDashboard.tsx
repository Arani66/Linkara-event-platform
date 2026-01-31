// CommunityAdminDashboard.tsx
import React, { useState, useRef, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/TopBar";
import communityLogo from "../assets/IEEE-Logo.png";
import CreatePostForm from "../components/CreatePostForm";
import CreateEventForm from "../components/CreateEventForm";
import EventPostCard from "../components/EventPostCard";
import NewEventCard from "../components/NewEventCard";
import RightPanel from "../components/RightPanel";
import type { JoinRequest } from "../types/notification";
import { useTheme } from "../App";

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

const CommunityAdminDashboard: React.FC = () => {
  const { isDarkMode } = useTheme();

  // State
  const [events, setEvents] = useState<Event[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [searchText, setSearchText] = useState("");
  const [createDropdownOpen, setCreateDropdownOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<"post" | "event" | null>(null);
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);

  const createBtnRef = useRef<HTMLButtonElement>(null);
  const createRef = useRef<HTMLDivElement>(null);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  // Mock notifications
  const [joinRequests, setJoinRequests] = useState<JoinRequest[]>([
    { id: 1, name: "John Doe", email: "john@gmail.com" },
    { id: 2, name: "Aisha Khan", email: "aisha@gmail.com" },
  ]);

  const handleAcceptRequest = (id: number) => {
    setJoinRequests(prev => prev.filter(req => req.id !== id));
  };

  const handleRejectRequest = (id: number) => {
    setJoinRequests(prev => prev.filter(req => req.id !== id));
  };

  const handleCreatePost = (data: any) => {
    const newPost = {
      id: posts.length + 1,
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
      id: events.length + 1,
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

  // Theme-aware classes
  const mainBg = isDarkMode ? "bg-gray-900" : "bg-gray-100";
  const middlePanelBg = isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-l";

  // Close create dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        createRef.current &&
        !createRef.current.contains(event.target as Node) &&
        createBtnRef.current &&
        !createBtnRef.current.contains(event.target as Node)
      ) {
        setCreateDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Properly position create dropdown
  const handleCreateClick = () => {
    if (createBtnRef.current) {
      const button = createBtnRef.current;
      const parent = button.offsetParent as HTMLElement;
      const rect = button.getBoundingClientRect();
      const parentRect = parent.getBoundingClientRect();

      setDropdownPos({
        top: rect.bottom - parentRect.top + 4,
        left: rect.left - parentRect.left,
      });
    }
    setCreateDropdownOpen(!createDropdownOpen);
  };

  return (
    <div className={`flex h-screen ${mainBg}`}>
      <Sidebar />
      <div className="flex-1 flex flex-col h-full relative">
        {/* Top Bar */}
        <TopBar
          showCreateButton
          onCreateClick={handleCreateClick}
          createBtnRef={createBtnRef}
          searchText={searchText}
          setSearchText={setSearchText}
          notifications={joinRequests}
          onAccept={handleAcceptRequest}
          onReject={handleRejectRequest}
          setIsRightPanelOpen={setIsRightPanelOpen} // pass setter
        />

        {/* Create Dropdown */}
        {createDropdownOpen && (
          <div
            ref={createRef}
            style={{
              position: "absolute",
              top: dropdownPos.top,
              left: dropdownPos.left,
              zIndex: 50,
            }}
            className={`w-44 rounded-lg border shadow-lg ${
              isDarkMode ? "bg-gray-800 text-white" : "bg-white text-black"
            }`}
          >
            <button
              className={`w-full px-4 py-2 text-left text-sm ${
                isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"
              }`}
              onClick={() => { setActiveForm("post"); setCreateDropdownOpen(false); }}
            >
              Create Post
            </button>
            <button
              className={`w-full px-4 py-2 text-left text-sm ${
                isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"
              }`}
              onClick={() => { setActiveForm("event"); setCreateDropdownOpen(false); }}
            >
              Create Event
            </button>
          </div>
        )}

        <div className={`flex flex-1 overflow-hidden`}>
          {/* Middle Panel */}
          <div className={`flex-1 overflow-y-auto p-6 space-y-6 ${middlePanelBg}`}>
            {activeForm === "post" && (
              <CreatePostForm onSubmit={handleCreatePost} onCancel={() => setActiveForm(null)} />
            )}
            {activeForm === "event" && (
              <CreateEventForm onSubmit={handleCreateEvent} onCancel={() => setActiveForm(null)} />
            )}

            {/* Posts */}
            {posts.map((post) => <EventPostCard key={post.id} {...post} />)}

            {/* Events */}
            {events
              .filter((e) => e.title.toLowerCase().includes(searchText.toLowerCase()))
              .map((event) => (
                <NewEventCard
                  key={event.id}
                  {...event}
                  onDelete={(id) => setEvents(events.filter(e => e.id !== id))}
                  onPin={(id) =>
                    setEvents(events.map(e => e.id === id ? { ...e, pinned: !e.pinned } : e))
                  }
                />
              ))}
          </div>

          {/* Right Panel */}
          <RightPanel
            logoSrc={communityLogo}
            isDarkMode={isDarkMode}
            onDateClick={(date) => console.log("Selected date:", date)}
            isMobileOpen={isRightPanelOpen} // mobile drawer state
            onClose={() => setIsRightPanelOpen(false)}
          />
        </div>
      </div>
    </div>
  );
};

export default CommunityAdminDashboard;
