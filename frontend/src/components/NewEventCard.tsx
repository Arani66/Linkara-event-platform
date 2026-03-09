import React, { useState, useRef, useEffect } from "react";
import { MoreVertical, Clock, CalendarIcon, MapPin, Tag } from "lucide-react";
import VisibilityBadge from "./VisibilityBadge";
import { useTheme } from "../App";

export interface EventCardProps {
  id: number;
  eventName: string;
  description: string;
  eventDate?: string;  
  eventTime?: string;   
  location?: string;    
  category?: string;    
  tags?: string[];
  image?: string;
  document_urls?: string[];
  communityName?: string;
  isPublic: boolean;
  createdAt?: string;
  onDelete?: (id: number) => void;
  onEdit?: (id: number) => void;
}

const NewEventCard: React.FC<EventCardProps> = ({
  id,
  eventName,
  description,
  eventDate,
  eventTime,
  location,
  category,
  tags = [],
  image,
  document_urls=[],
  communityName = "Community", // safe fallback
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

  // ✅ Match middle panel background color
  const cardBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const textColor = isDarkMode ? "text-gray-200" : "text-gray-800";
  const descColor = isDarkMode ? "text-gray-300" : "text-gray-700";
  const menuBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const menuHover = isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100";
  const menuBorder = isDarkMode ? "border-gray-700" : "border-gray-200";
  const tagBg = isDarkMode ? "bg-gray-700" : "bg-gray-200";
  const tagText = isDarkMode ? "text-gray-300" : "text-gray-600";

  return (
    <div className={`${cardBg} rounded-xl overflow-hidden relative`}>
      {/* Visibility Badge - Top Left */}
      <VisibilityBadge isPublic={isPublic} />

{/* Three Dot Menu - Top Right (ONLY visible if onEdit or onDelete is provided) */}
      {(onEdit || onDelete) && (
        <div className="absolute top-3 right-3 z-10">
          <button
            onClick={() => setMenuOpen((prev) => !prev)}
            className={`p-2 rounded-full backdrop-blur-sm transition-all ${
              isDarkMode
                ? "bg-gray-700/80 hover:bg-gray-600"
                : "bg-white/80 hover:bg-gray-200"
            } shadow-lg`}
          >
            <MoreVertical className={`h-5 w-5 ${isDarkMode ? "text-white" : "text-gray-800"}`} />
          </button>

          {menuOpen && (
            <div
              ref={menuRef}
              className={`absolute right-0 mt-2 w-40 rounded-lg border ${menuBorder} ${menuBg} shadow-xl overflow-hidden`}
            >
              {onEdit && (
                <button
                  onClick={() => { onEdit(id); setMenuOpen(false); }}
                  className={`w-full px-4 py-2.5 text-left text-sm font-medium ${menuHover} ${textColor} transition-colors`}
                >
                  Edit
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => {
                    if (confirm('Are you sure you want to delete this event?')) {
                      onDelete(id);
                    }
                    setMenuOpen(false);
                  }}
                  className={`w-full px-4 py-2.5 text-left text-sm font-medium text-red-600 ${
                    isDarkMode ? "hover:bg-red-900/20" : "hover:bg-red-50"
                  } transition-colors`}
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Event Image */}
      {image && (
        <img src={image} alt={eventName} className="w-full h-72 object-cover" />
      )}

      {/* Event Content */}
      
      <div className="p-5">
        <h3 className={`text-xl font-bold mb-2 ${textColor}`}>{eventName}</h3>

        {/* ✅ NEW: Event details row */}
        <div className={`flex flex-wrap gap-4 mb-3 text-sm font-medium ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
          {eventDate && (
            <span className={`flex items-center gap-2 pt-1 pb-1 pr-3 pl-0 ${isDarkMode ? "text-[#0a8ab5]" : "text-[#04445f]"}`}>
              <CalendarIcon size={12} />
              {new Date(eventDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          )}
          {eventTime && (
            <span className={`flex items-center gap-2 px-3 py-1 ${isDarkMode ? "text-[#0a8ab5]" : "text-[#04445f]"}`}>
              <Clock size={12} />
              {eventTime}
            </span>
          )}
          {location && (
            <span className={`flex items-center gap-2 px-3 py-1 ${isDarkMode ? "text-[#0a8ab5]" : "text-[#04445f]"}`}>
              <MapPin size={12} />
              {location}
            </span>
          )}
          {category && (
            <span className={`flex items-center gap-2 px-3 py-1 ${isDarkMode ? "text-[#0a8ab5]" : "text-[#04445f]"}`}>
              <Tag size={12} />
              {category}
            </span>
          )}
        </div>

  <p className={`text-sm whitespace-pre-line leading-relaxed ${descColor}`}>
    {description}
  </p>
  
  {/* PDF ATTACHMENT SECTION */}
        {document_urls.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4 pt-3 border-t border-gray-100 dark:border-gray-800">
            {document_urls.map((doc, index) => {
              const docLink = doc.startsWith('http') ? doc : `http://localhost:5001/${doc.replace(/^\//, '')}`;
              return (
                <a
                  key={index}
                  href={docLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${isDarkMode ? "bg-[#0a8ab5]/20 text-[#0a8ab5] hover:bg-[#0a8ab5]/40" : "bg-[#04445f]/10 text-[#04445f] hover:bg-[#04445f]/20"}`}
                >
                  📄 View Attachment {document_urls.length > 1 ? index + 1 : ''}
                </a>
              );
            })}
          </div>
        )}

</div>

      {/* Footer */}
      <div className={`px-5 py-3 border-t ${isDarkMode ? "border-gray-700" : "border-gray-300"}`}>
        <div className="flex items-center justify-between">
          <span className={`text-xs font-medium ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
            {communityName} 
          </span>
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