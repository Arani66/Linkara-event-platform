import React from "react";

interface VisibilityBadgeProps {
  isPublic: boolean;
}

const VisibilityBadge: React.FC<VisibilityBadgeProps> = ({ isPublic }) => {
  return (
    <div className="absolute top-3 left-3 z-10">
      <span 
        className={`px-3 py-1 text-white text-xs font-bold rounded-full shadow-lg uppercase tracking-wider backdrop-blur-md border ${
          isPublic 
            ? "bg-green-500/80 border-green-400/50" 
            : "bg-red-500/80 border-red-400/50"
        }`}
      >
        {isPublic ? "Public" : "Private"}
      </span>
    </div>
  );
};

export default VisibilityBadge;