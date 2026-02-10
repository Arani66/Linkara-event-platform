import React from "react";
import { useTheme } from "../App";

export interface EventPostCardProps {
  id: number;
  caption: string;
  link?: string;
  hashtags?: string[];
  image?: string;
  eventName?: string; // NEW - Linked event name
  eventDate?: string; // NEW - Linked event date
  isEventPublic?: boolean; // NEW - Event visibility
  createdAt?: string; // NEW - Post creation timestamp
  communityName?: string; // NEW - Community name
}

const EventPostCard: React.FC<EventPostCardProps> = ({
  id,
  caption,
  link,
  hashtags,
  image,
  eventName,
  eventDate,
  isEventPublic,
  createdAt,
  communityName = "IEEE Student Branch",
}) => {
  const { isDarkMode } = useTheme();

  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";
  const textColor = isDarkMode ? "text-gray-200" : "text-gray-700";
  const linkColor = isDarkMode ? "text-blue-400" : "text-blue-600";
  const tagBg = isDarkMode ? "bg-blue-800" : "bg-blue-100";
  const tagText = isDarkMode ? "text-blue-200" : "text-blue-600";
  const metaColor = isDarkMode ? "text-gray-500" : "text-gray-500";

  return (
    <div className={`${cardBg} rounded-lg shadow overflow-hidden max-w-md mx-auto mb-6 relative`}>
      {/* Event Link Badge (if linked to event) */}
      {eventName && (
        <div className={`px-4 py-2 border-b ${isDarkMode ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-gray-50"}`}>
          <div className="flex items-center gap-2 text-xs font-bold">
            <span className={isEventPublic ? "text-green-500" : "text-orange-500"}>
              {isEventPublic ? "🎯 " : "🔒 "}
            </span>
            <span className={isDarkMode ? "text-gray-300" : "text-gray-700"}>
              {eventName}
            </span>
            {eventDate && (
              <span className="text-gray-500">
                • {new Date(eventDate).toLocaleDateString()}
              </span>
            )}
            <span className={isEventPublic ? "text-green-500" : "text-orange-500"}>
              • {isEventPublic ? "Public" : "Members Only"}
            </span>
          </div>
        </div>
      )}

      {/* Post Creation Timestamp */}
      {createdAt && (
        <div className={`px-4 pt-3 text-[10px] ${metaColor}`}>
          🗓️ Posted: {new Date(createdAt).toLocaleDateString()} at {new Date(createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </div>
      )}

      {/* Post Image */}
      {image && <img src={image} alt={caption} className="w-full h-48 object-cover" />}

      {/* Post Content */}
      <div className="p-4">
        <p className={`${textColor} whitespace-pre-line`}>{caption}</p>
        
        {/* External Link */}
        {link && (
          <a href={link} target="_blank" rel="noopener noreferrer" className={`${linkColor} underline block mt-2 hover:opacity-80 text-sm`}>
            🔗 {link}
          </a>
        )}
        
        {/* Hashtags */}
        {hashtags && hashtags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1">
            {hashtags.map((tag, idx) => (
              <span key={idx} className={`${tagText} text-xs font-medium ${tagBg} px-2 py-1 rounded-full`}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className={`px-4 py-3 border-t ${isDarkMode ? "border-gray-700" : "border-gray-200"} flex items-center justify-between text-xs ${metaColor}`}>
        <span className="flex items-center gap-1">
          👤 {communityName}
        </span>
        {/* Engagement metrics placeholder */}
        <span className="flex items-center gap-3">
          <span>❤️ 0</span>
          <span>💬 0</span>
          <button className="hover:underline">🔄 Share</button>
        </span>
      </div>
    </div>
  );
};

export default EventPostCard;