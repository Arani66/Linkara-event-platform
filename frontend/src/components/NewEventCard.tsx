import React, { useState, useRef, useEffect } from "react";
import { MoreVertical } from "lucide-react";
import VisibilityBadge from "./VisibilityBadge";
import { useTheme } from "../App";

export interface EventCardProps {
  id: number;
  title: string;
  description: string;
  date: string;
  time: string;
  sponsor: string;
  image?: string;
  pinned?: boolean;
  isPublic?: boolean;
  onDelete?: (id: number) => void;
  onPin?: (id: number) => void;
}

const NewEventCard: React.FC<EventCardProps> = ({
  id,
  title,
  description,
  date,
  time,
  sponsor,
  image,
  pinned = false,
  isPublic = true,
  onDelete,
  onPin
}) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const { isDarkMode } = useTheme();

  /* -----------------------------
     Close menu on outside click
     ----------------------------- */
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

  /* -----------------------------
     Theme-based styles
     ----------------------------- */
  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";
  const titleColor = isDarkMode ? "text-gray-200" : "text-gray-900";
  const descColor = isDarkMode ? "text-gray-300" : "text-gray-700";
  const footerStyle = isDarkMode
    ? "text-gray-400 border-gray-700"
    : "text-gray-500 border-gray-200";
  const menuBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const menuHover = isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100";
  const menuBorder = isDarkMode ? "border-gray-700" : "border-gray-200";

  return (
    <div className={`${cardBg} rounded-lg shadow overflow-hidden relative max-w-md mx-auto mb-6`}>
      <VisibilityBadge isPublic={isPublic} />

      {image && (
        <img
          src={image}
          alt={title}
          className="w-full h-48 object-cover"
        />
      )}

      <div className="p-4">
        <h3 className={`text-lg font-semibold ${titleColor}`}>
          {title}
        </h3>
        <p className={`mt-2 whitespace-pre-line ${descColor}`}>
          {description}
        </p>
      </div>

      <div className={`px-4 py-2 flex items-center justify-between border-t text-sm ${footerStyle}`}>
        <span>
          {date} · {time} · Sponsor: {sponsor}
        </span>

        <button
          onClick={() => setMenuOpen((prev) => !prev)}
          className={`rounded-full p-1 ${
            isDarkMode ? "hover:bg-gray-700" : "hover:bg-gray-100"
          }`}
        >
          <MoreVertical className="h-5 w-5" />
        </button>
      </div>

      {/* MENU */}
      {menuOpen && (
        <div
          ref={menuRef}
          className={`absolute right-4 top-12 z-50 w-44 rounded-lg border ${menuBorder} ${menuBg} shadow-lg text-white`}
        >
          <button
            onClick={() => {
              onDelete?.(id);
              setMenuOpen(false);
            }}
            className={`w-full px-4 py-2 text-left text-sm ${menuHover}`}
          >
            Delete Post
          </button>

          <button
            onClick={() => {
              onPin?.(id);
              setMenuOpen(false);
            }}
            className={`w-full px-4 py-2 text-left text-sm ${menuHover}`}
          >
            {pinned ? "Unpin Post" : "Pin Post"}
          </button>
        </div>
      )}
    </div>
  );
};

export default NewEventCard;
