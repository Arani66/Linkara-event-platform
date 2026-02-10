import React from "react";
import { useTheme } from "../App";

interface VisibilityBadgeProps {
  isPublic: boolean;
}

const VisibilityBadge: React.FC<VisibilityBadgeProps> = ({ isPublic }) => {
  const { isDarkMode } = useTheme();

  return (
    <div className="absolute top-3 left-3 z-10">
      <span
        className={`px-3 py-1 rounded-full text-[10px] font-black uppercase shadow-lg ${
          isPublic
            ? isDarkMode
              ? "bg-green-900/80 text-green-200 border border-green-700"
              : "bg-green-100 text-green-700 border border-green-300"
            : isDarkMode
              ? "bg-orange-900/80 text-orange-200 border border-orange-700"
              : "bg-orange-100 text-orange-700 border border-orange-300"
        }`}
      >
        {isPublic ? "🟢 PUBLIC" : "🔒 MEMBERS ONLY"}
      </span>
    </div>
  );
};

export default VisibilityBadge;