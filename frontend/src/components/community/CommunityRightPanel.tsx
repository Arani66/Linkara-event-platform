import React from "react";
import { X, Filter as FilterIcon } from "lucide-react";
import Calendar from "../Calendar";
import CommunityAdminFilter from "./Communityadminfilter";

interface CommunityAdminFilterCalendarPanelProps {
  isDarkMode?: boolean;
  isMobileOpen?: boolean;
  onClose?: () => void;
  onDateClick?: (date: Date) => void;
  onCompanyChange?: (value: string) => void;
  onCategoryChange?: (value: string) => void;
  onFilterReset?: () => void;
}

const CommunityRightPanel: React.FC<CommunityAdminFilterCalendarPanelProps> = ({
  isDarkMode = false,
  isMobileOpen = false,
  onClose = () => {},
  onDateClick,
  onCompanyChange,
  onCategoryChange,
  onFilterReset,
}) => {
  const bg       = isDarkMode ? "bg-slate-900"    : "bg-white";
  const border   = isDarkMode ? "border-gray-700" : "border-gray-200";
  const text     = isDarkMode ? "text-white"      : "text-[#04445F]";
  const closeBtn = isDarkMode
    ? "hover:bg-slate-800 text-white"
    : "hover:bg-gray-100 text-slate-800";

  return (
    <>
      {/* ═══════════════════════════════════════════
          DESKTOP — static panel, always visible lg+
      ═══════════════════════════════════════════ */}
      <aside
        className={`
          hidden lg:flex flex-col flex-shrink-0
          w-80 border-l ${border} ${bg}
          overflow-y-auto
        `}
      >
        <PanelContent
          isDarkMode={isDarkMode}
          onDateClick={onDateClick}
          onCompanyChange={onCompanyChange}
          onCategoryChange={onCategoryChange}
          onFilterReset={onFilterReset}
        />
      </aside>

      {/* ═══════════════════════════════════════════
          MOBILE — fixed overlay, slides in from right
      ═══════════════════════════════════════════ */}
      <aside
        className={`
          lg:hidden
          fixed inset-y-0 right-0 z-50 w-80
          flex flex-col shadow-2xl
          transform transition-transform duration-300 ease-in-out
          ${isMobileOpen ? "translate-x-0" : "translate-x-full"}
          ${bg}
        `}
      >
        {/* Mobile header */}
        <div
          className={`
            flex items-center justify-between shrink-0
            px-4 py-4 border-b ${border}
          `}
        >
          <div className="flex items-center gap-2">
            <FilterIcon size={16} className={text} />
            <span className={`font-bold text-sm ${text}`}>
              Filters & Calendar
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close panel"
            className={`p-2 rounded-full transition-colors ${closeBtn}`}
          >
            <X size={20} />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <PanelContent
            isDarkMode={isDarkMode}
            onDateClick={onDateClick}
            onCompanyChange={onCompanyChange}
            onCategoryChange={onCategoryChange}
            onFilterReset={onFilterReset}
          />
        </div>
      </aside>

      {/* ═══════════════════════════════════════════
          MOBILE — backdrop overlay
      ═══════════════════════════════════════════ */}
      {isMobileOpen && (
        <div
          onClick={onClose}
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity"
        />
      )}
    </>
  );
};

// ─────────────────────────────────────────────
//  Inner content — shared between desktop & mobile
// ─────────────────────────────────────────────

interface PanelContentProps {
  isDarkMode: boolean;
  onDateClick?: (date: Date) => void;
  onCompanyChange?: (value: string) => void;
  onCategoryChange?: (value: string) => void;
  onFilterReset?: () => void;
}

const PanelContent: React.FC<PanelContentProps> = ({
  isDarkMode,
  onDateClick,
  onCompanyChange,
  onCategoryChange,
  onFilterReset,
}) => {
  const sectionBg     = isDarkMode ? "bg-slate-800/50"  : "bg-gray-50";
  const sectionBorder = isDarkMode ? "border-slate-700" : "border-gray-100";
  const labelColor    = isDarkMode ? "text-slate-400"   : "text-slate-500";

  return (
    <div className="flex flex-col gap-4 p-4">

      {/* Filter section */}
      <div className={`rounded-xl border p-4 ${sectionBg} ${sectionBorder}`}>
        <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${labelColor}`}>
          Filters
        </p>
        <CommunityAdminFilter
          onCompanyChange={onCompanyChange}
          onCategoryChange={onCategoryChange}
          onReset={onFilterReset}
        />
      </div>

      {/* Calendar section */}
      <div className={`rounded-xl border p-4 ${sectionBg} ${sectionBorder}`}>
        <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${labelColor}`}>
          Calendar
        </p>
        <Calendar onDateClick={onDateClick} />
      </div>

    </div>
  );
};

export default CommunityRightPanel;