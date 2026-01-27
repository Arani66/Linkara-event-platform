// CommunityAdminDashboard.tsx
import React, { useState, useRef, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";
import Calendar from "../components/Calendar";
import communityLogo from "../assets/IEEE-Logo.png";

import CreatePostForm from "../components/CreatePostForm";
import CreateEventForm from "../components/CreateEventForm";
import EventCard from "../components/EventCard";
import EventPostCard from "../components/EventPostCard";
import type { JoinRequest } from "../types/notification";
import { useTheme } from "../App";
import NewEventCard from "../components/NewEventCard";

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

  const [events, setEvents] = useState<Event[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [searchText, setSearchText] = useState("");
  const [createDropdownOpen, setCreateDropdownOpen] = useState(false);
  const [activeForm, setActiveForm] = useState<"post" | "event" | null>(null);

  const createBtnRef = useRef<HTMLButtonElement>(null);
  const createRef = useRef<HTMLDivElement>(null);
  const [dropdownPos, setDropdownPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });

  // 👥 Mock user join requests for notifications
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
  const dropdownBg = isDarkMode ? "bg-gray-800 border-gray-700 text-white" : "bg-white border text-black";
  const dropdownHover = isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100";
  const bgColor = isDarkMode ? "bg-gray-900" : "bg-white";
  const borderColor = isDarkMode ? "border-l border-gray-700" : "border-r border-gray-200";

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
        {/* Top Bar with notifications */}
        <TopBar
          showCreateButton
          onCreateClick={handleCreateClick}
          createBtnRef={createBtnRef}
          searchText={searchText}
          setSearchText={setSearchText}
          notifications={joinRequests}
          onAccept={handleAcceptRequest}
          onReject={handleRejectRequest}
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
            className={`w-44 rounded-lg border shadow-lg ${dropdownBg}`}
          >
            <button
              className={`w-full px-4 py-2 text-left text-sm ${dropdownHover}`}
              onClick={() => { setActiveForm("post"); setCreateDropdownOpen(false); }}
            >
              Create Post
            </button>
            <button
              className={`w-full px-4 py-2 text-left text-sm ${dropdownHover}`}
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
          <div className={`w-80 ${bgColor} ${borderColor} border-l p-4 flex-shrink-0`}>
            <div className="mx-auto h-28 w-28 rounded-full overflow-hidden">
              <img src={communityLogo} alt="Community Logo" className="h-full w-full object-contain" />
            </div>
            <h4 className="mt-6 mb-3 text-center font-semibold text-white">Book Sponsor Meetings</h4>
            <Calendar onDateClick={(date) => console.log("Selected date:", date)} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityAdminDashboard;
