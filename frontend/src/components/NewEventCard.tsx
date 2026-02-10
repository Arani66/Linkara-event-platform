import React, { useState, useRef, useEffect } from "react";
import { MoreVertical, Calendar, Clock, Users, FileText } from "lucide-react";
import VisibilityBadge from "./VisibilityBadge";
import { useTheme } from "../App";

export interface EventCardProps {
  id: number;
  title: string;
  description: string;
  eventDate: string; // Changed from 'date'
  eventTime: string; // Changed from 'time'
  registrationDeadline?: string; // NEW
  sponsor: string;
  image?: string;
  pinned?: boolean;
  isPublic?: boolean;
  createdAt?: string; // NEW
  postsCount?: number; // NEW
  status?: "upcoming" | "registration_closed" | "today" | "completed" | "cancelled"; // NEW
  onDelete?: (id: number) => void;
  onPin?: (id: number) => void;
  onEdit?: (id: number) => void;
  onViewPosts?: (id: number) => void;
  userRole?: "volunteer" | "member" | "sponsor" | "admin"; // NEW
}

const NewEventCard: React.FC<EventCardProps> = ({
  id,
  title,
  description,
  eventDate,
  eventTime,
  registrationDeadline,
  sponsor,
  image,
  pinned = false,
  isPublic = true,
  createdAt,
  postsCount = 0,
  status = "upcoming",
  onDelete,
  onPin,
  onEdit,
  onViewPosts,
  userRole = "volunteer",
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const { isDarkMode } = useTheme();

  const borderColor = isDarkMode ? "border-gray-700" : "border-gray-200";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };

    if (menuOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [menuOpen]);

  // Calculate days until registration deadline
  const getDaysUntilDeadline = () => {
    if (!registrationDeadline) return null;
    const today = new Date();
    const deadline = new Date(registrationDeadline);
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const daysLeft = getDaysUntilDeadline();

  // Status badge
  const getStatusBadge = () => {
    switch (status) {
      case "upcoming":
        if (daysLeft !== null && daysLeft > 0) {
          return <span className="text-green-600 text-xs font-bold">🟢 Registration Open ({daysLeft} days left)</span>;
        }
        return <span className="text-green-600 text-xs font-bold">🟢 Upcoming</span>;
      case "registration_closed":
        return <span className="text-yellow-600 text-xs font-bold">🟡 Registration Closed</span>;
      case "today":
        return <span className="text-blue-600 text-xs font-bold">🔵 Event Today</span>;
      case "completed":
        return <span className="text-gray-600 text-xs font-bold">⚫ Event Completed</span>;
      case "cancelled":
        return <span className="text-red-600 text-xs font-bold">🔴 Cancelled</span>;
      default:
        return null;
    }
  };

  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";
  const titleColor = isDarkMode ? "text-gray-200" : "text-gray-900";
  const descColor = isDarkMode ? "text-gray-300" : "text-gray-700";
  const metaColor = isDarkMode ? "text-gray-400" : "text-gray-500";
  const footerStyle = isDarkMode ? "text-gray-400 border-gray-700" : "text-gray-500 border-gray-200";
  const menuBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const menuHover = isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100";
  const menuBorder = isDarkMode ? "border-gray-700" : "border-gray-200";

  // Show menu only for members/admins
  const canEdit = userRole === "member" || userRole === "admin";

  return (
    <div className={`${cardBg} rounded-lg shadow overflow-hidden relative max-w-md mx-auto mb-6`}>
      <VisibilityBadge isPublic={isPublic} />

      {image && <img src={image} alt={title} className="w-full h-48 object-cover" />}

      <div className="p-4">
        <h3 className={`text-lg font-semibold ${titleColor}`}>{title}</h3>
        <p className={`mt-2 whitespace-pre-line text-sm ${descColor}`}>{description}</p>
      </div>

      {/* Metadata */}
      <div className={`px-4 py-3 space-y-2 text-xs ${metaColor}`}>
        <div className="flex items-center gap-2">
          <Calendar size={14} />
          <span>Event: {new Date(eventDate).toLocaleDateString()} • {eventTime}</span>
        </div>
        {registrationDeadline && (
          <div className="flex items-center gap-2">
            <Clock size={14} />
            <span>Registration Closes: {new Date(registrationDeadline).toLocaleDateString()}</span>
          </div>
        )}
        <div className="flex items-center gap-2">
          <Users size={14} />
          <span>Sponsor: {sponsor}</span>
        </div>
        <div className="flex items-center justify-between">
          {getStatusBadge()}
        </div>
        {createdAt && (
          <div className="flex items-center gap-2 text-[10px]">
            <span>🗓️ Created: {new Date(createdAt).toLocaleDateString()}</span>
          </div>
        )}
        {(userRole === "member" || userRole === "admin") && postsCount > 0 && (
          <div className="flex items-center gap-2">
            <FileText size={14} />
            <button
              onClick={() => onViewPosts?.(id)}
              className="text-blue-500 hover:underline font-bold"
            >
              {postsCount} Post{postsCount !== 1 ? "s" : ""} • Click to view
            </button>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className={`px-4 py-2 flex items-center justify-between border-t text-sm ${footerStyle}`}>
        <span className="text-xs">Organized by: IEEE Student Branch</span>

        {canEdit && (
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`rounded-full p-1 ${isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"}`}
          >
            <MoreVertical className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* MENU (Members/Admin only) */}
      {menuOpen && canEdit && (
        <div
          ref={menuRef}
          className={`absolute right-4 top-12 z-50 w-44 rounded-lg border ${menuBorder} ${menuBg} shadow-lg`}
        >
          <button
            onClick={() => {
              onEdit?.(id);
              setMenuOpen(false);
            }}
            className={`w-full px-4 py-2 text-left text-sm ${menuHover} ${titleColor}`}
          >
            Edit Event
          </button>

          <button
            onClick={() => {
              onDelete?.(id);
              setMenuOpen(false);
            }}
            className={`w-full px-4 py-2 text-left text-sm text-red-500 ${isDarkMode ? "hover:bg-red-900/20" : "hover:bg-red-50"}`}
          >
            Delete Event
          </button>

          <button
            onClick={() => {
              onPin?.(id);
              setMenuOpen(false);
            }}
            className={`w-full px-4 py-2 text-left text-sm ${menuHover} ${titleColor}`}
          >
            {pinned ? "Unpin Event" : "Pin Event"}
          </button>

          {postsCount > 0 && (
            <button
              onClick={() => {
                onViewPosts?.(id);
                setMenuOpen(false);
              }}
              className={`w-full px-4 py-2 text-left text-sm ${menuHover} ${titleColor}`}
            >
              View Linked Posts
            </button>
          )}
        </div>
      )}

      {/* Action Buttons for Volunteers */}
      {userRole === "volunteer" && (
        <div className="px-4 py-3 flex gap-2">
          <button className="flex-1 px-4 py-2 bg-blue-600 text-white text-sm font-bold rounded-lg hover:bg-blue-700">
            Interested ❤️
          </button>
          <button className={`flex-1 px-4 py-2 border ${borderColor} text-sm font-bold rounded-lg ${isDarkMode ? "hover:bg-gray-800" : "hover:bg-gray-50"}`}>
            Share 🔄
          </button>
        </div>
      )}
    </div>
  );
};

export default NewEventCard;