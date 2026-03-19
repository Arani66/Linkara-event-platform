import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "../../App";
import { MoreVertical, MapPin, CalendarClock } from "lucide-react";

export interface UserEventCardProps {
  id: number;
  title: string;
  location?: string;
  eventDate?: string;
  eventTime?: string;
  clubName?: string;
  imageUrl?: string;
  visibility: "Public" | "Private";
  onClick?: () => void;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
}

const UserSmallEventCard: React.FC<UserEventCardProps> = ({
  id,
  title,
  location,
  eventDate,
  eventTime,
  clubName,
  imageUrl,
  visibility,
  onClick,
  onEdit,
  onDelete,
}) => {
  const { isDarkMode } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const formattedDate = eventDate
    ? new Date(eventDate).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      })
    : null;

  const getFullImageUrl = (url?: string) => {
    if (!url || url === "null" || url === "undefined") {
      return "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg";
    }

    if (/^https?:\/\//i.test(url)) {
      try {
        const parsed = new URL(url);
        const pathFilename = (parsed.pathname.split('/').pop() || '').trim();
        const hasPathExtension = /\.[a-z0-9]{2,5}$/i.test(pathFilename);
        if (parsed.pathname.startsWith('/uploads/') && !hasPathExtension) {
          return "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg";
        }
        if (parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1") {
          return `${window.location.origin}${parsed.pathname}`;
        }
      } catch {
        // If parsing fails, fall back to original string.
      }
      return url;
    }

    // Fix Windows backslash paths and force an absolute same-origin path.
    const cleanUrl = url.replace(/\\/g, "/").replace(/^\/+/, "");
    const filename = (cleanUrl.split('/').pop() || '').trim();
    const hasExtension = /\.[a-z0-9]{2,5}$/i.test(filename);
    if (cleanUrl.startsWith('uploads/') && !hasExtension) {
      return "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg";
    }
    return `/${cleanUrl}`;
  };

  return (
    <div
      onClick={onClick}
      className={`rounded-3xl shadow-sm border-2 flex flex-col overflow-hidden
        hover:shadow-lg hover:scale-[1.02] transition-all duration-150 cursor-pointer
        ${isDarkMode
          ? "bg-slate-900 border-slate-700 hover:border-[#4CAF50]"
          : "bg-white border-gray-200 hover:border-[#4CAF50]"
        } h-full`}
    >
      {/* ── IMAGE ── */}
      <div className="relative w-full h-40 shrink-0">
        <img
          src={getFullImageUrl(imageUrl)}
          alt={title}
          className="w-full h-full object-cover"
        />

        {/* Public / Private badge — top right */}
        <div
          className={`absolute top-0 right-0 py-1 px-3 text-xs font-semibold rounded-bl-lg text-white
            ${visibility === "Public" ? "bg-green-600" : "bg-gray-600"}`}
        >
          {visibility}
        </div>
      </div>

      {/* ── CONTENT ── */}
      <div className="p-4 flex-1 flex flex-col gap-2">

        {/* Title */}
        <h3
          className={`text-base font-bold truncate ${
            isDarkMode ? "text-slate-100" : "text-slate-900"
          }`}
          title={title}
        >
          {title}
        </h3>

        {/* Location */}
        {location && (
          <div className={`flex items-center gap-1.5 text-sm truncate ${
            isDarkMode ? "text-slate-400" : "text-slate-500"
          }`}>
            <MapPin size={13} className="shrink-0" />
            <span className="truncate">{location}</span>
          </div>
        )}

        {/* Date & Time */}
        {(formattedDate || eventTime) && (
          <div className={`flex items-center gap-1.5 text-sm ${
            isDarkMode ? "text-slate-400" : "text-slate-500"
          }`}>
            <CalendarClock size={13} className="shrink-0" />
            <span>
              {[formattedDate, eventTime].filter(Boolean).join(" • ")}
            </span>
          </div>
        )}

        {/* Club name + three dot menu */}
        <div className="mt-auto flex items-center justify-between pt-1">
          <span className={`text-sm font-medium truncate ${
            isDarkMode ? "text-slate-400" : "text-slate-500"
          }`}>
            {clubName}
          </span>

          {/* Three dot menu */}
          {(onEdit || onDelete) && (
            <div className="relative shrink-0" ref={menuRef}>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuOpen((prev) => !prev);
                }}
                className={`p-1.5 rounded-full transition-colors ${
                  isDarkMode
                    ? "hover:bg-slate-700 text-slate-400"
                    : "hover:bg-gray-100 text-gray-500"
                }`}
              >
                <MoreVertical size={16} />
              </button>

              {menuOpen && (
                <div
                  className={`absolute right-0 bottom-8 w-32 rounded-lg border shadow-xl overflow-hidden z-10
                    ${isDarkMode
                      ? "bg-slate-800 border-slate-700"
                      : "bg-white border-gray-200"
                    }`}
                >
                  {onEdit && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onEdit(id);
                        setMenuOpen(false);
                      }}
                      className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-colors
                        ${isDarkMode
                          ? "hover:bg-slate-700 text-slate-200"
                          : "hover:bg-slate-100 text-slate-800"
                        }`}
                    >
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm("Are you sure you want to delete this event?")) {
                          onDelete(id);
                        }
                        setMenuOpen(false);
                      }}
                      className={`w-full px-4 py-2.5 text-left text-sm font-medium text-red-500 transition-colors
                        ${isDarkMode ? "hover:bg-red-900/30" : "hover:bg-red-50"}`}
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserSmallEventCard;
