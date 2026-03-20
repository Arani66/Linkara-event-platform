import React, { useState, useContext } from "react";
import { CheckCircle2, CalendarRange, ChevronFirst, ChevronLast, Menu, X, LogOut, Gift, Users } from "lucide-react";
import logo from "../../assets/new_linkara_logo.png";
import { ThemeContext } from "../../App";

export type AdminNavKey = "approvals" | "events" | "sponsors" | "communities";

interface AdminSidebarProps {
  active: AdminNavKey;
  onSelect: (key: AdminNavKey) => void;
  onLogout?: () => void;
  isMobileOpen?: boolean;
  onMobileToggle?: () => void;
  showMobileToggleButton?: boolean;
}


const navItems: { key: AdminNavKey; label: string; icon: React.ElementType }[] = [
  { key: "approvals", label: "Approvals", icon: CheckCircle2 },
  { key: "events", label: "Events", icon: CalendarRange },
  { key: "sponsors", label: "Sponsors", icon: Gift },
  { key: "communities", label: "Communities", icon: Users },
];

const AdminSidebar: React.FC<AdminSidebarProps> = ({
  active,
  onSelect,
  onLogout,
  isMobileOpen,
  onMobileToggle,
  showMobileToggleButton = true,
}) => {
  const themeContext = useContext(ThemeContext)
  const isDarkMode = themeContext?.isDarkMode ?? false
  const [internalMobileOpen, setInternalMobileOpen] = useState(false);

  const mobileOpen = isMobileOpen ?? internalMobileOpen;

  const textColor = isDarkMode ? "text-gray-200" : "text-primary";
  const hoverBg = isDarkMode ? "hover:bg-gray-800" : "hover:bg-primary";
  const activeBg = isDarkMode ? "bg-gray-800" : "bg-primary";

  const toggleMobile = () => {
    if (typeof isMobileOpen === 'boolean') {
      onMobileToggle?.();
      return;
    }
    setInternalMobileOpen((prev) => !prev);
  };

  const handleSelect = (key: AdminNavKey) => {
    onSelect(key);
    if (typeof isMobileOpen === 'boolean') {
      if (mobileOpen) onMobileToggle?.();
      return;
    }
    setInternalMobileOpen(false);
  };

  return (
    <>
      {showMobileToggleButton && (
        <button
          className="md:hidden fixed top-4 left-4 z-50 rounded-lg bg-primary p-2 text-white shadow-lg"
          onClick={toggleMobile}
          aria-label="Toggle sidebar"
        >
          {mobileOpen ? <X /> : <Menu />}
        </button>
      )}

      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={toggleMobile} />}

      <aside
        className={`
          fixed top-0 left-0 z-50 flex h-screen w-64 flex-col shadow-2xl
          transition-all duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
          border-r
          ${isDarkMode ? 'bg-gray-900 border-gray-700/55' : 'bg-white border-[#04445F]/15'}
        `}
      >
        <div className={`flex items-center border-b px-4 h-14 sm:h-16 ${isDarkMode ? 'border-gray-700' : 'border-slate-200'}`}>
          <img
            src={logo}
            alt="Linkara"
            className="w-36 transition-all duration-300"
          />
        </div>

        <nav className="flex-1 space-y-2 px-2 py-4">
          {navItems.map(({ key, label, icon: Icon }) => {
            const isActive = active === key;
            return (
              <button
                key={key}
                onClick={() => handleSelect(key)}
                className={`
                  group relative flex w-full items-center h-12 rounded-full px-3
                  transition-all duration-300
                  justify-start
                  ${isActive ? `${activeBg} text-white` : `${textColor} ${hoverBg} hover:text-white`}
                `}
              >
                <Icon className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110" />
                <span
                  className="ml-3 transition-all duration-300 opacity-100 w-auto translate-x-0"
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        <div className={`border-t px-2 py-4 ${isDarkMode ? 'border-gray-700' : 'border-slate-200'}`}>
          <button
            onClick={onLogout}
            className={`
              group relative flex h-12 w-full items-center rounded-full px-3 transition
              justify-start
              ${isDarkMode ? 'text-red-400 hover:bg-red-500 hover:text-white' : 'text-red-500 hover:bg-red-50 hover:text-red-600'}
            `}
          >
            <LogOut className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110" />
            <span
              className="ml-3 transition-all duration-300 opacity-100 w-auto translate-x-0"
            >
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
