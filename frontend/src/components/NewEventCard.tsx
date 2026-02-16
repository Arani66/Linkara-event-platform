import React, { useState, useRef, useEffect } from "react";
import { MoreVertical, Clock } from "lucide-react";
import VisibilityBadge from "./VisibilityBadge";
import { useTheme } from "../App";

export interface EventCardProps {
  id: number;
  eventName: string;
  description: string;
  tags?: string[];
  image?: string;
  isPublic: boolean;
  createdAt?: string; // NEW: Created date
  onDelete?: (id: number) => void;
  onEdit?: (id: number) => void;
}

const NewEventCard: React.FC<EventCardProps> = ({
  id,
  eventName,
  description,
  tags = [],
  image,
  isPublic,
  createdAt,
  onDelete,
  onEdit,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const { isDarkMode } = useTheme();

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

  // Format date helper
  const formatDate = (dateString?: string) => {
    if (!dateString) return null;
    
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInHours = Math.floor(diffInMs / (1000 * 60 * 60));
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInHours < 1) {
      const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
      return diffInMinutes < 1 ? 'Just now' : `${diffInMinutes}m ago`;
    } else if (diffInHours < 24) {
      return `${diffInHours}h ago`;
    } else if (diffInDays < 7) {
      return `${diffInDays}d ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
  };

  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";
  const textColor = isDarkMode ? "text-gray-200" : "text-gray-800";
  const descColor = isDarkMode ? "text-gray-300" : "text-gray-700";
  const menuBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const menuHover = isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100";
  const menuBorder = isDarkMode ? "border-gray-700" : "border-gray-200";
  const tagBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const tagText = isDarkMode ? "text-gray-300" : "text-gray-600";

  return (
    <div className={`${cardBg} rounded-xl shadow-lg overflow-hidden max-w-md mx-auto mb-6 relative`}>
      {/* Visibility Badge - Top Left */}
      <VisibilityBadge isPublic={isPublic} />

      {/* Three Dot Menu - Top Right */}
      <div className="absolute top-3 right-3 z-10">
        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className={`p-2 rounded-full backdrop-blur-sm transition-all ${isDarkMode ? "bg-gray-900/80 hover:bg-gray-800" : "bg-white/80 hover:bg-gray-100"} shadow-lg`}
        >
          <MoreVertical className={`h-5 w-5 ${isDarkMode ? "text-white" : "text-gray-800"}`} />
        </button>

        {/* Dropdown Menu */}
        {menuOpen && (
          <div
            ref={menuRef}
            className={`absolute right-0 mt-2 w-40 rounded-lg border ${menuBorder} ${menuBg} shadow-xl overflow-hidden`}
          >
            <button
              onClick={() => {
                onEdit?.(id);
                setMenuOpen(false);
              }}
              className={`w-full px-4 py-2.5 text-left text-sm font-medium ${menuHover} ${textColor} transition-colors`}
            >
              Edit
            </button>
            <button
              onClick={() => {
                if (confirm('Are you sure you want to delete this event?')) {
                  onDelete?.(id);
                }
                setMenuOpen(false);
              }}
              className={`w-full px-4 py-2.5 text-left text-sm font-medium text-red-600 ${isDarkMode ? "hover:bg-red-900/20" : "hover:bg-red-50"} transition-colors`}
            >
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Event Image */}
      {image && (
        <img 
          src={image} 
          alt={eventName} 
          className="w-full h-72 object-cover"
        />
      )}

      {/* Event Content */}
      <div className="p-5">
        {/* Event Name */}
        <h3 className={`text-xl font-bold mb-3 ${textColor}`}>
          {eventName}
        </h3>

        {/* Description */}
        <p className={`text-sm whitespace-pre-line leading-relaxed ${descColor}`}>
          {description}
        </p>

        {/* Tags */}
        {tags.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {tags.map((tag, idx) => (
              <span 
                key={idx} 
                className={`text-xs font-medium px-3 py-1 rounded-full ${tagBg} ${tagText}`}
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className={`px-5 py-3 border-t ${isDarkMode ? "border-gray-800" : "border-gray-200"}`}>
        <div className="flex items-center justify-between">
          <span className={`text-xs font-medium ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
            IEEE Student Branch
          </span>
          {/* Created Date - Right Side */}
          {createdAt && (
            <span className={`text-xs font-medium flex items-center gap-1 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
              <Clock size={12} />
              {formatDate(createdAt)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default NewEventCard;