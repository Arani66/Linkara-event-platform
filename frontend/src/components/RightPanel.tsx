import React from "react";
import Calendar from "./Calendar";

interface RightPanelProps {
  logoSrc: string;
  onDateClick?: (date: Date) => void;
  isDarkMode?: boolean;
  isMobileOpen?: boolean; // controls mobile drawer
  onClose?: () => void;   // called when overlay clicked
}

const RightPanel: React.FC<RightPanelProps> = ({
  logoSrc,
  onDateClick,
  isDarkMode,
  isMobileOpen = false,
  onClose = () => {},
}) => {
  const bgColor = isDarkMode ? "bg-gray-900" : "bg-white";
  const borderColor = isDarkMode ? "border-l border-gray-700" : "border-l border-gray-200";
  const textColor = isDarkMode ? "text-white" : "text-gray-800";

  return (
    <>
      {/* Desktop panel */}
      <div
        className={`
          hidden md:flex flex-col flex-shrink-0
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
          Book Sponsor Meetings
        </h4>

        <div className="flex-grow">
          <Calendar className="w-full" onDateClick={onDateClick} />
        </div>
      </div>

      {/* Mobile panel */}
      <div
        className={`
          md:hidden fixed top-0 right-0 h-full w-full sm:w-64 ${bgColor} ${borderColor} z-40 p-4
          transform ${isMobileOpen ? "translate-x-0" : "translate-x-full"}
          transition-transform duration-300 flex flex-col
        `}
      >
        <div className="flex justify-center items-center h-32 sm:h-36 mb-4">
          <img
            src={logoSrc}
            alt="Community Logo"
            className="h-24 sm:h-28 w-auto object-contain"
          />
        </div>

        <h4 className={`mt-4 mb-3 text-center font-semibold ${textColor}`}>
          Book Sponsor Meetings
        </h4>

        <div className="flex-grow">
          <Calendar className="w-full" onDateClick={onDateClick} />
        </div>
      </div>

      {/* Overlay */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 z-30 md:hidden"
          onClick={onClose}
        />
      )}
    </>
  );
};

export default RightPanel;
