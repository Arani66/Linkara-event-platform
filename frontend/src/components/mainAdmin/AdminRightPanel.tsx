import React from "react";
import { X, Filter as FilterIcon } from "lucide-react";
import Calendar from "./Calendar";
import Filter from "./Filter";

interface AdminRightPanelProps {
  onDateClick?: (date: Date) => void;
  isDarkMode?: boolean;
  isMobileOpen?: boolean;
  onClose?: () => void;
}

const AdminRightPanel: React.FC<AdminRightPanelProps> = ({
  onDateClick,
  isDarkMode = false,
  isMobileOpen = false,
  onClose = () => {},
}) => {
  const bg       = isDarkMode ? "bg-slate-900"    : "bg-white";
  const border   = isDarkMode ? "border-gray-700" : "border-gray-200";
  const text     = isDarkMode ? "text-white"      : "text-[#04445F]";
  const closeBtn = isDarkMode
    ? "hover:bg-slate-800 text-white"
    : "hover:bg-gray-100 text-slate-800";

  const sectionBg     = isDarkMode ? "bg-slate-800/50"  : "bg-gray-50";
  const sectionBorder = isDarkMode ? "border-slate-700" : "border-gray-100";
  const labelColor    = isDarkMode ? "text-slate-400"   : "text-slate-500";

  return (
    <>
      {/* DESKTOP */}
      <aside className={`hidden lg:flex flex-col flex-shrink-0 w-80 h-full overflow-y-auto border-l ${border} ${bg} pt-4 px-4`}>
        <div className="flex flex-col gap-4 mb-8">
          <div className={`rounded-xl border p-4 ${sectionBg} ${sectionBorder}`}>
            <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${labelColor}`}>
              Filters
            </p>
            <Filter />
          </div>

          {/* Calendar section */}
          <div className={`rounded-xl border p-4 ${sectionBg} ${sectionBorder}`}>
            <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${labelColor}`}>
              Calendar
            </p>
            <Calendar onDateClick={onDateClick} />
          </div>
        </div>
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
          <button onClick={onClose} aria-label="Close panel" className={`p-2 rounded-full transition-colors ${closeBtn}`}>
            <X size={20} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* Filter section */}
          <div className={`rounded-xl border p-4 ${sectionBg} ${sectionBorder}`}>
            <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${labelColor}`}>
              Filters
            </p>
            <Filter />
          </div>

          {/* Calendar section */}
          <div className={`rounded-xl border p-4 ${sectionBg} ${sectionBorder}`}>
            <p className={`text-xs font-bold uppercase tracking-widest mb-3 ${labelColor}`}>
              Calendar
            </p>
            <Calendar onDateClick={onDateClick} />
          </div>
        </div>
      </aside>

      {/* BACKDROP */}
      {isMobileOpen && (
        <div onClick={onClose} className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-40 transition-opacity" />
      )}
    </>
  );
};

export default AdminRightPanel;
