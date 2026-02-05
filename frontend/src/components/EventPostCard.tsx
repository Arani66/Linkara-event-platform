// EventPostCard.tsx
import React from "react";
import { useTheme } from "../App"; // <-- import theme

export interface EventPostCardProps {
  id: number;
  caption: string;
  link?: string;
  hashtags?: string[];
  image?: string;
}

const EventPostCard: React.FC<EventPostCardProps> = ({ id, caption, link, hashtags, image }) => {
  const { isDarkMode } = useTheme();

  // Dynamic classes based on theme
  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";
  const textColor = isDarkMode ? "text-gray-200" : "text-gray-700";
  const linkColor = isDarkMode ? "text-blue-400" : "text-blue-600";
  const tagBg = isDarkMode ? "bg-blue-800" : "bg-blue-100";
  const tagText = isDarkMode ? "text-blue-200" : "text-blue-600";

  return (
    <div className={`${cardBg} rounded-lg shadow overflow-hidden max-w-md mx-auto mb-6 relative`}>
      {image && <img src={image} alt={caption} className="w-full h-48 object-cover" />}
      <div className="p-4">
        <p className={`${textColor} whitespace-pre-line`}>{caption}</p>
        {link && (
          <a href={link} className={`${linkColor} underline block mt-2`}>
            {link}
          </a>
        )}
        {hashtags && hashtags.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1">
            {hashtags.map((tag, idx) => (
              <span key={idx} className={`${tagText} text-sm font-medium ${tagBg} px-2 py-1 rounded-full`}>
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventPostCard;
