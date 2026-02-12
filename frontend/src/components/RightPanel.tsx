import React from "react";
import { X } from "lucide-react";
import Calendar from "./Calendar";

interface RightPanelProps {
  logoSrc: string;
  onDateClick?: (date: Date) => void;
  isDarkMode?: boolean;
  isMobileOpen?: boolean;
  onClose?: () => void;
  calendarType?: 'sponsor' | 'admin'; // NEW: Differentiate calendar behavior
}

const RightPanel: React.FC<RightPanelProps> = ({
  logoSrc,
  onDateClick,
  isDarkMode,
  isMobileOpen = false,
  onClose = () => {},
  calendarType = 'sponsor', // Default to sponsor
}) => {
  const bgColor = isDarkMode ? "bg-gray-900" : "bg-black";
  const borderColor = isDarkMode ? "border-l border-gray-700" : "border-l border-gray-200";
  const textColor = isDarkMode ? "text-white" : "text-gray-800";

  // Title based on calendar type
  const title = calendarType === 'sponsor' 
    ? "Book Sponsor Meetings" 
    : "Community Events & Meetings";

  return (
    <>
      {/* Desktop panel - Shows only on XL screens */}
      <div
        className={`
          hidden xl:flex flex-col flex-shrink-0
          w-full sm:w-64 md:w-72 lg:w-80
          ${bgColor} ${borderColor} p-4
        `}
      >
        <div className="flex justify-center items-center h-32 sm:h-36 md:h-40 lg:h-44 mb-4">
          <img
            src={logoSrc}
            alt="Community Logo"
            className="h-24 sm:h-28 md:h-32 lg:h-36 w-auto object-contain"
          />
        </div>

        <h4 className={`mt-4 mb-3 text-center font-semibold ${textColor}`}>
          {title}
        </h4>

        <div className="flex-grow overflow-y-auto">
          <Calendar className="w-full" onDateClick={onDateClick} />
        </div>
      </div>

      {/* Mobile/Tablet panel - Slides from right */}
      <div
        className={`
          xl:hidden fixed top-0 right-0 h-full w-80 sm:w-96 ${bgColor} ${borderColor} z-50 p-4
          transform ${isMobileOpen ? "translate-x-0 shadow-2xl" : "translate-x-full"}
          transition-transform duration-300 ease-in-out flex flex-col
        `}
      >
        {/* Mobile Close Button */}
        <div className="flex items-center justify-between mb-4">
          <h4 className={`font-semibold ${textColor}`}>
            {calendarType === 'sponsor' ? 'Calendar' : 'Events'}
          </h4>
          <button
            onClick={onClose}
            className={`p-2 rounded-lg transition-all duration-200 active:scale-95 ${
              isDarkMode 
                ? "text-gray-200 hover:bg-gray-700" 
                : "text-gray-600 hover:bg-gray-100"
            }`}
            aria-label="Close panel"
          >
            <X size={20} />
          </button>
        </div>

        <div className="flex justify-center items-center h-32 sm:h-36 mb-4">
          <img
            src={logoSrc}
            alt="Community Logo"
            className="h-24 sm:h-28 w-auto object-contain"
          />
        </div>

        <h4 className={`mt-4 mb-3 text-center font-semibold ${textColor}`}>
          {title}
        </h4>

        <div className="flex-grow overflow-y-auto">
          <Calendar className="w-full" onDateClick={onDateClick} />
        </div>
      </div>

      {/* Overlay - IMPROVED: Added backdrop blur */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 xl:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}
    </>
  );
};

export default RightPanel;