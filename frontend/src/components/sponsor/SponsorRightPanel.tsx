import React, { useState } from "react";
import { X, Filter as FilterIcon, Info } from "lucide-react";
import Calendar from "../Calendar";
import SponsorFilter from "./SponsorFilter";

interface FilterCalendarPanelProps {
  isDarkMode?: boolean;
  isMobileOpen?: boolean;
  onClose?: () => void;
  onDateClick?: (date: Date) => void;
  calendarEvents?: any[];
  communities?: string[];
  categories?: string[];
  filterCommunity?: string;
  filterCategory?: string;
  onCommunityChange?: (value: string) => void;
  onCategoryChange?: (value: string) => void;
  onFilterReset?: () => void;
}

const SponsorRightPanel: React.FC<FilterCalendarPanelProps> = ({
  isDarkMode = false,
  isMobileOpen = false,
  onClose = () => {},
  onDateClick,
  calendarEvents = [],
  communities = [],
  categories = [],
  filterCommunity = "",
  filterCategory = "",
  onCommunityChange,
  onCategoryChange,
  onFilterReset,
}) => {
  const bg       = isDarkMode ? "bg-slate-900"    : "bg-white";
  const border   = isDarkMode ? "border-gray-700" : "border-gray-200";
  const text     = isDarkMode ? "text-white"      : "text-[#04445F]";
  const closeBtn = isDarkMode
    ? "hover:bg-slate-800 text-white"
    : "hover:bg-gray-100 text-slate-800";

  const sharedFilterProps = {
    isDarkMode,
    communities,
    categories,
    community: filterCommunity,
    category: filterCategory,
    onCommunityChange: onCommunityChange ?? (() => {}),
    onCategoryChange:  onCategoryChange  ?? (() => {}),
    onReset:           onFilterReset     ?? (() => {}),
  };

  return (
    <>
      {/* DESKTOP */}
      <aside className={`hidden lg:flex flex-col flex-shrink-0 w-80 border-l ${border} ${bg} overflow-hidden`}>
        <PanelContent
          isDarkMode={isDarkMode}
          onDateClick={onDateClick}
          calendarEvents={calendarEvents}
          filterProps={sharedFilterProps}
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
          <button onClick={onClose} aria-label="Close panel"
            className={`p-2 rounded-full transition-colors ${closeBtn}`}>
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-hidden">
          <PanelContent
            isDarkMode={isDarkMode}
            onDateClick={onDateClick}
            calendarEvents={calendarEvents}
            filterProps={sharedFilterProps}
          />
        </div>
      </aside>

      {/* BACKDROP */}
      {isMobileOpen && (
        <div onClick={onClose}
          className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity" />
      )}
    </>
  );
};

interface PanelContentProps {
  isDarkMode: boolean;
  onDateClick?: (date: Date) => void;
  calendarEvents?: any[];
  filterProps: React.ComponentProps<typeof SponsorFilter>;
}

const PanelContent: React.FC<PanelContentProps> = ({
  isDarkMode,
  onDateClick,
  calendarEvents = [],
  filterProps,
}) => {
  const sectionBg     = isDarkMode ? "bg-slate-800/50"  : "bg-gray-50";
  const sectionBorder = isDarkMode ? "border-slate-700" : "border-gray-100";
  const labelColor    = isDarkMode ? "text-slate-400"   : "text-slate-500";

  const [legendOpen, setLegendOpen] = useState(false);

  return (
    <div className="flex flex-col gap-3 p-3">

      {/* Filter section */}
      <div className={`rounded-xl border p-3 ${sectionBg} ${sectionBorder}`}>
        <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${labelColor}`}>
          Filters
        </p>
        <SponsorFilter {...filterProps} />
      </div>

      {/* Calendar section */}
      <div className={`rounded-xl border p-2 pb-3 ${sectionBg} ${sectionBorder}`}>
        <div className="flex items-center justify-between mb-2 px-1">
          <p className={`text-xs font-bold uppercase tracking-widest ${labelColor}`}>
            Calendar
          </p>

          {/* ✅ Just the icon — legend appears on hover/click */}
          <div className="relative">
            <button
              onClick={() => setLegendOpen(!legendOpen)}
              className={`p-1 rounded-lg transition-colors ${
                isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-400 hover:text-slate-700"
              }`}
              title="Color Legend"
            >
              <Info size={14} />
            </button>

            {/* ✅ Dropdown legend */}
            {legendOpen && (
              <>
                <div className="fixed inset-0 z-40" onClick={() => setLegendOpen(false)} />
                <div className={`absolute right-0 top-full mt-1 w-44 p-3 rounded-xl border shadow-2xl z-50 ${
                  isDarkMode ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-white border-gray-200 text-gray-600"
                }`}>
                  <p className="text-[10px] font-bold uppercase tracking-wider mb-2 border-b border-gray-500/20 pb-1.5">
                    Color Legend
                  </p>
                  <div className="space-y-2 text-xs font-medium">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-red-500 shrink-0" /> Past Meeting
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-green-500 shrink-0" /> In Process
                    </div>
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0" /> Upcoming Meeting
                    </div>
                    <div className="flex items-center gap-2.5 mt-2 pt-2 border-t border-gray-500/20">
                      <div className="w-2 h-2 rounded-full bg-yellow-500 shrink-0" /> My Meeting
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        <div className="w-full">
          <Calendar
            events={calendarEvents}
            onDateClick={onDateClick}
          />
        </div>
      </div>

    </div>
  );
};

export default SponsorRightPanel;