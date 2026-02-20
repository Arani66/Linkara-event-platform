import React from "react";
import { X } from "lucide-react";
import Calendar from "../Calendar";

interface AdminRightPanelProps {
  logoSrc: string;
  onDateClick?: (date: Date) => void;
  isDarkMode?: boolean;
  isMobileOpen?: boolean;
  onClose?: () => void;
}

const AdminRightPanel: React.FC<AdminRightPanelProps> = ({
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
      {/* Desktop panel - Shows only on LG screens and above */}
      <div
        className={`
          hidden lg:fixed lg:flex flex-col flex-shrink-0 overflow-hidden
          top-14 sm:top-16 right-0
          w-60 lg:w-64
          h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)]
          ${bgColor} ${borderColor} p-3
        `}
      >
        <div className="flex justify-center items-center h-24 mb-2">
          <img
            src={logoSrc}
            alt="Linkara Logo"
            className="h-20 lg:h-24 w-auto object-contain"
          />
        </div>

        <h4 className={`mb-2 text-center text-sm font-semibold ${textColor}`}>
          Events Calendar
        </h4>

        <div className="flex-grow">
          <Calendar onDateClick={onDateClick} />
        </div>
      </div>

      {/* Mobile/Tablet panel - Slides from right */}
      <div
        className={`
          lg:hidden fixed top-14 sm:top-16 right-0 h-[calc(100vh-3.5rem)] sm:h-[calc(100vh-4rem)] w-60 sm:w-64 ${bgColor} ${borderColor} z-50 p-3 overflow-hidden
          transform ${isMobileOpen ? "translate-x-0 shadow-2xl" : "translate-x-full"}
          transition-transform duration-300 ease-in-out flex flex-col
        `}
      >
        {/* Mobile Close Button */}
        <div className="flex items-center justify-between mb-4">
          <h4 className={`font-semibold ${textColor}`}>
            Events Calendar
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

        <div className="flex justify-center items-center h-20 sm:h-24 mb-2">
          <img
            src={logoSrc}
            alt="Linkara Logo"
            className="h-16 sm:h-20 w-auto object-contain"
          />
        </div>

        <h4 className={`mb-2 text-center text-sm font-semibold ${textColor}`}>
          Events Calendar
        </h4>

        <div className="flex-grow">
          <Calendar onDateClick={onDateClick} />
        </div>
      </div>

      {/* Overlay */}
      {isMobileOpen && (
        <div
          className="fixed top-14 sm:top-16 left-0 right-0 bottom-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={onClose}
        />
      )}
    </>
  );
};

export default AdminRightPanel;
