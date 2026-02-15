import React from "react";
import { Clock } from "lucide-react";
import { useTheme } from "../App";

export interface EventPostCardProps {
  id: number;
  heading: string;
  description: string;
  tags?: string[];
  image?: string;
  communityName?: string;
  createdAt?: string; // NEW: Created date
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
}

const EventPostCard: React.FC<EventPostCardProps> = ({
  id,
  heading,
  description,
  tags = [],
  image,
  communityName = "IEEE Student Branch",
  createdAt,
  onEdit,
  onDelete,
}) => {
  const { isDarkMode } = useTheme();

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
  const tagBg = isDarkMode ? "bg-gray-800" : "bg-gray-100";
  const tagText = isDarkMode ? "text-gray-300" : "text-gray-600";
  const metaColor = isDarkMode ? "text-gray-400" : "text-gray-500";

  return (
    <div className={`${cardBg} rounded-xl shadow-lg overflow-hidden max-w-md mx-auto mb-6 relative`}>
      {/* Post Image */}
      {image && (
        <img 
          src={image} 
          alt={heading} 
          className="w-full h-72 object-cover"
        />
      )}

      {/* Post Content */}
      <div className="p-5">
        {/* Heading */}
        <h3 className={`text-xl font-bold mb-3 ${textColor}`}>
          {heading}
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
          <span className={`text-xs font-medium ${metaColor}`}>
            {communityName}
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

export default EventPostCard;