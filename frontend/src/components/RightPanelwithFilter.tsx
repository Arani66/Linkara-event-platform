import React from "react";
import { X, Filter as FilterIcon } from "lucide-react";
import Calendar from "./Calendar";
import UserFilter from "./Users/UserFilter";

interface UserRightPanelProps {
  isDarkMode?: boolean;
  isMobileOpen?: boolean;
  onClose?: () => void;
  onDateClick?: (date: Date) => void;
  filterInstitute: string;
  filterClub: string;
  filterCategory: string;
  onInstituteChange: (val: string) => void;
  onClubChange: (val: string) => void;
  onCategoryChange: (val: string) => void;
}

const UserRightPanel: React.FC<UserRightPanelProps> = ({
  isDarkMode = false,
  isMobileOpen = false,
  onClose = () => {},
  onDateClick,
  filterInstitute,        // ✅ destructure
  filterClub,             // ✅ destructure
  filterCategory,         // ✅ destructure
  onInstituteChange,      // ✅ destructure
  onClubChange,           // ✅ destructure
  onCategoryChange,       // ✅ destructure
}) => {
  const bg       = isDarkMode ? "bg-slate-900"    : "bg-white";
  const border   = isDarkMode ? "border-gray-700" : "border-gray-200";
  const text     = isDarkMode ? "text-white"      : "text-[#04445F]";
  const closeBtn = isDarkMode
    ? "hover:bg-slate-800 text-white"
    : "hover:bg-gray-100 text-slate-800";

  return (
    <>
      {/* DESKTOP */}
      <aside className={`hidden lg:flex flex-col flex-shrink-0 w-80 border-l ${border} ${bg} overflow-hidden`}>
        <PanelContent
          isDarkMode={isDarkMode}
          onDateClick={onDateClick}
          filterInstitute={filterInstitute}
          filterClub={filterClub}
          filterCategory={filterCategory}
          onInstituteChange={onInstituteChange}
          onClubChange={onClubChange}
          onCategoryChange={onCategoryChange}
        />
      </aside>

      {/* MOBILE */}
      <aside className={`
        lg:hidden fixed inset-y-0 right-0 z-50 w-80
        flex flex-col shadow-2xl
        transform transition-transform duration-300 ease-in-out
        ${isMobileOpen ? "translate-x-0" : "translate-x-full"}
        ${bg}
      `}>
        <div className={`flex items-center justify-between shrink-0 px-4 py-4 border-b ${border}`}>
          <div className="flex items-center gap-2">
            <FilterIcon size={16} className={text} />
            <span className={`font-bold text-sm ${text}`}>Filters & Calendar</span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className={`p-2 rounded-full transition-colors ${closeBtn}`}
          >
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <PanelContent
            isDarkMode={isDarkMode}
            onDateClick={onDateClick}
            filterInstitute={filterInstitute}
            filterClub={filterClub}
            filterCategory={filterCategory}
            onInstituteChange={onInstituteChange}
            onClubChange={onClubChange}
            onCategoryChange={onCategoryChange}
          />
        </div>
      </aside>

      {/* BACKDROP */}
      {isMobileOpen && (
        <div
          onClick={onClose}
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
        />
      )}
    </>
  );
};

// ─── Inner content ─────────────────────────────────────────────────────────

interface PanelContentProps {
  isDarkMode: boolean;
  onDateClick?: (date: Date) => void;
  filterInstitute: string;       // ✅ add
  filterClub: string;            // ✅ add
  filterCategory: string;        // ✅ add
  onInstituteChange: (val: string) => void;  // ✅ add
  onClubChange: (val: string) => void;       // ✅ add
  onCategoryChange: (val: string) => void;   // ✅ add
}

const PanelContent: React.FC<PanelContentProps> = ({
  isDarkMode,
  onDateClick,
  filterInstitute,
  filterClub,
  filterCategory,
  onInstituteChange,
  onClubChange,
  onCategoryChange,
}) => {
  const sectionBg     = isDarkMode ? "bg-slate-800/50"  : "bg-gray-50";
  const sectionBorder = isDarkMode ? "border-slate-700" : "border-gray-100";
  const labelColor    = isDarkMode ? "text-slate-400"   : "text-slate-500";

  return (
    <div className={`flex flex-col gap-3 p-3 overflow-y-auto h-full [scrollbar-width:thin] ${
      isDarkMode
        ? '[scrollbar-color:#64748b_#0f172a] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-slate-900 [&::-webkit-scrollbar-thumb]:bg-slate-500 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-slate-400'
        : '[scrollbar-color:#94a3b8_#e2e8f0] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-slate-100 [&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-slate-500'
    }`}>

      {/* Filter section */}
      <div className={`rounded-xl border p-3 ${sectionBg} ${sectionBorder}`}>
        <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${labelColor}`}>
          Filters
        </p>
        <UserFilter                              // ✅ pass all filter props
          filterInstitute={filterInstitute}
          filterClub={filterClub}
          filterCategory={filterCategory}
          onInstituteChange={onInstituteChange}
          onClubChange={onClubChange}
          onCategoryChange={onCategoryChange}
        />
      </div>

      {/* Calendar section */}
      <div className={`rounded-xl border p-2 pb-3 ${sectionBg} ${sectionBorder}`}>
        <p className={`text-xs font-bold uppercase tracking-widest mb-1 px-1 ${labelColor}`}>
          Calendar
        </p>
        <div className="w-full">
          <Calendar onDateClick={onDateClick} />
        </div>
      </div>

    </div>
  );
};

export default UserRightPanel;