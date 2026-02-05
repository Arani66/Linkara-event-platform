import React from "react";

interface VisibilityBadgeProps {
  isPublic: boolean;
}

const VisibilityBadge: React.FC<VisibilityBadgeProps> = ({ isPublic }) => {
  return (
    <div
      className={`absolute top-3 right-3 px-3 py-1 text-xs font-semibold rounded-full shadow
        ${isPublic ? "bg-[#4CAF50]" : "bg-[#6C757D]"}
        text-white`}
    >
      {isPublic ? "Public" : "Private"}
    </div>
  );
};

export default VisibilityBadge;
