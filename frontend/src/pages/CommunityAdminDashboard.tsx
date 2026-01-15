import React, { useState, useRef, useEffect } from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";
import { MoreVertical } from "lucide-react";
import Calendar from "../components/Calendar"; // ← MUI Calendar
import communityLogo from "../assets/IEEE-Logo.png";
import eventImg from "../assets/vertex_event_image.png";

type Event = {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  sponsor: string;
  countdown?: string;
  link?: string;
  hashtags?: string[];
  image?: string;
  pinned?: boolean;
};

const CommunityAdminDashboard: React.FC = () => {
  const [events, setEvents] = useState<Event[]>([
    {
      id: 1,
      title: "Vertex'25",
      description: "Vertex’25 is not just an event...",
      date: "2026-01-20",
      time: "10:00 AM",
      sponsor: "IEEE RAS",
      countdown: "6 Days More – The wait is nearly over!",
      link: "https://vertex25.app/register",
      hashtags: ["#vertex25", "#ieeeras", "#ras"],
      image: eventImg,
    },
    {
      id: 2,
      title: "Beach Cleanup Drive",
      description: "Join us to clean the beach area and plant trees.",
      date: "2026-01-25",
      time: "6:00 AM",
      sponsor: "Eco Foundation",
      image: eventImg,
    },
  ]);

  const [searchText, setSearchText] = useState("");
  const [activeEventMenu, setActiveEventMenu] = useState<number | null>(null);
  const [calendarDate, setCalendarDate] = useState<Date | null>(null);
  const [createDropdownOpen, setCreateDropdownOpen] = useState(false);

  const createRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (createRef.current && !createRef.current.contains(event.target as Node)) {
        setCreateDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleDeleteEvent = (id: number) =>
    setEvents(events.filter((e) => e.id !== id));

  const handlePinEvent = (id: number) =>
    setEvents(events.map((e) => (e.id === id ? { ...e, pinned: !e.pinned } : e)));

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar />

      <div className="flex-1 flex flex-col h-full relative">
        <TopBar
          searchText={searchText}
          setSearchText={setSearchText}
          showCreateButton
          onCreateClick={() => setCreateDropdownOpen(!createDropdownOpen)}
        />

        {/* Create Dropdown */}
        {createDropdownOpen && (
          <div
            ref={createRef}
            className="absolute top-16 right-[calc(50%-220px)] z-50 w-44 rounded-lg border bg-white shadow-lg"
          >
            <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100">
              Create Post
            </button>
            <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100">
              Create Event
            </button>
          </div>
        )}

        <div className="flex flex-1 overflow-hidden">
          {/* Middle Panel */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {events
              .filter((e) =>
                e.title.toLowerCase().includes(searchText.toLowerCase())
              )
              .map((event) => (
                <div
                  key={event.id}
                  className="bg-white rounded-lg shadow overflow-hidden mx-auto max-w-md relative"
                >
                  {event.image && (
                    <img
                      src={event.image}
                      alt={event.title}
                      className="w-full h-48 object-cover"
                    />
                  )}
                  <div className="p-4">
                    {event.countdown && (
                      <div className="text-sm text-red-500 font-medium mb-2">
                        {event.countdown}
                      </div>
                    )}
                    <h3 className="text-lg font-semibold">{event.title}</h3>
                    <p className="mt-2 text-gray-700 whitespace-pre-line">
                      {event.description}
                    </p>
                  </div>

                  {/* Footer */}
                  <div className="px-4 py-2 flex items-center justify-between border-t text-sm text-gray-500">
                    <span>
                      {event.date} · {event.time} · Sponsor: {event.sponsor}
                    </span>
                    <button
                      onClick={() =>
                        setActiveEventMenu(
                          activeEventMenu === event.id ? null : event.id
                        )
                      }
                      className="rounded-full p-1 hover:bg-gray-100"
                    >
                      <MoreVertical className="h-5 w-5" />
                    </button>
                  </div>

                  {activeEventMenu === event.id && (
                    <div className="absolute right-4 top-12 z-50 w-44 rounded-lg border bg-white shadow-lg">
                      <button
                        onClick={() => handleDeleteEvent(event.id)}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
                      >
                        Delete Post
                      </button>
                      <button
                        onClick={() => handlePinEvent(event.id)}
                        className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100"
                      >
                        {event.pinned ? "Unpin Post" : "Pin Post"}
                      </button>
                      <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-100">
                        Edit Post
                      </button>
                    </div>
                  )}
                </div>
              ))}
          </div>

          {/* Right Panel */}
          <div className="w-80 border-l bg-white p-4 flex-shrink-0">
            <div className="mx-auto h-28 w-28 rounded-full overflow-hidden">
              <img
                src={communityLogo}
                alt="Community Logo"
                className="h-full w-full object-contain"
              />
            </div>
            <h4 className="mt-6 mb-3 text-center font-semibold">
              Book Sponsor Meetings
            </h4>

            {/* MUI Calendar */}
            <Calendar onDateClick={(date) => setCalendarDate(date)} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CommunityAdminDashboard;
