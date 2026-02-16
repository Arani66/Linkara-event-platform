// SponsorSidebar.tsx
import React, { useState, useEffect } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  Home,
  Building2,
  BadgeDollarSign,
  FileText,
  LogOut,
  ChevronFirst,
  ChevronLast,
  X,
} from "lucide-react";
import logo from "../../assets/new_linkara_logo.png";
import { useTheme } from "../../App";

type MenuItem = {
  label: string;
  path: string;
  icon: React.ElementType;
};

interface SponsorSidebarProps {
  onWidthChange?: (width: number) => void;
  isMobileOpen?: boolean;
  onMobileClose?: () => void;
}

// ✅ UPDATED: Paths maintained with /sponsor prefix for correct browser routing
const menuItems: MenuItem[] = [
  { label: "Home", path: "/sponsor/home", icon: Home },
  { label: "Sponsor", path: "/sponsor/list", icon: Building2 },
  {
    label: "Sponsorship",
    path: "/sponsor/sponsorships",
    icon: BadgeDollarSign,
  },
  { label: "Proposal", path: "/sponsor/proposals", icon: FileText },
];

const SponsorSidebar: React.FC<SponsorSidebarProps> = ({
  onWidthChange,
  isMobileOpen = false,
  onMobileClose = () => {},
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const { isDarkMode } = useTheme();
  const navigate = useNavigate(); // ✅ ADDED

  // Notify parent about sidebar width (desktop only)
  useEffect(() => {
    if (window.innerWidth >= 768) {
      onWidthChange?.(collapsed ? 80 : 256);
    }
  }, [collapsed, onWidthChange]);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  // ✅ ADDED: Logout handler
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const bgColor = isDarkMode ? "bg-gray-900" : "bg-white";
  const textColor = isDarkMode ? "text-gray-200" : "text-[#04445F]";
  const hoverBg = isDarkMode ? "hover:bg-gray-800" : "hover:bg-primary";
  const activeBg = isDarkMode ? "bg-gray-800" : "bg-primary";
  const tooltipBg = isDarkMode ? "bg-gray-700" : "bg-primary";
  const borderColor = isDarkMode
    ? "border-r border-gray-700"
    : "border-r border-gray-200";

  const showFull = isMobileOpen || !collapsed;

  return (
    <>
      {/* MOBILE OVERLAY */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden backdrop-blur-sm transition-opacity duration-300"
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed md:relative top-0 left-0 z-50
          flex h-screen flex-col ${bgColor} ${borderColor}
          transition-all duration-300 ease-in-out
          ${isMobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full"}
          ${collapsed ? "md:w-20" : "md:w-64"}
          w-64 md:translate-x-0 md:shadow-none
          overflow-x-hidden
          [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]
        `}
      >
        {/* HEADER */}
        <div
          className={`flex items-center h-14 sm:h-16 border-b transition-all overflow-hidden ${
            isDarkMode ? "border-gray-700" : "border-gray-200"
          } ${showFull ? "justify-between px-4" : "justify-center px-1"}`}
        >
          {/* Logo */}
          <div
            className={`flex items-center overflow-hidden transition-all duration-300 ${
              showFull ? "opacity-100 w-auto" : "opacity-0 w-0"
            }`}
          >
            <img
              src={logo}
              alt="Linkara"
              className="shrink-0 object-contain w-32 sm:w-40 h-10 sm:h-12"
            />
          </div>

          {/* Desktop Toggle Button */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`hidden md:flex shrink-0 items-center justify-center h-8 w-8 rounded-lg transition-all duration-200 ${textColor} ${hoverBg} hover:text-white active:scale-95`}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <ChevronLast size={18} /> : <ChevronFirst size={18} />}
          </button>

          {/* Mobile Close Button */}
          {isMobileOpen && (
            <button
              onClick={onMobileClose}
              className={`md:hidden shrink-0 flex items-center justify-center h-8 w-8 rounded-lg transition-all duration-200 ${textColor} ${hoverBg} hover:text-white active:scale-95`}
              aria-label="Close menu"
            >
              <X size={20} />
            </button>
          )}
        </div>

        {/* MENU */}
        <nav
          className="flex-1 space-y-1.5 sm:space-y-2 py-3 sm:py-4 overflow-y-auto overflow-x-hidden"
          style={{
            paddingLeft: showFull ? "0.5rem" : "0.25rem",
            paddingRight: showFull ? "0.5rem" : "0.25rem",
          }}
        >
          {menuItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={label}
              to={path}
              onClick={onMobileClose}
              className={({ isActive }) =>
                `group relative flex items-center h-11 sm:h-12 rounded-full px-3 transition-all duration-200 ${
                  showFull ? "justify-start" : "justify-center"
                } ${
                  isActive
                    ? `${activeBg} text-white shadow-md`
                    : `${textColor} ${hoverBg}`
                } hover:text-white active:scale-95`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={`h-5 w-5 shrink-0 transition-transform duration-200 ${
                      isActive ? "" : "group-hover:scale-110"
                    }`}
                  />

                  {showFull && (
                    <span className="ml-3 text-sm sm:text-base font-medium transition-all duration-300 truncate">
                      {label}
                    </span>
                  )}

                  {/* Desktop Tooltip (when collapsed) */}
                  {!showFull && (
                    <span
                      className={`absolute left-full ml-4 rounded-md px-3 py-1.5 text-xs sm:text-sm ${tooltipBg} text-white whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none z-[60] shadow-lg`}
                    >
                      {label}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* LOGOUT */}
        <div
          className={`py-3 sm:py-4 border-t ${
            isDarkMode ? "border-gray-700" : "border-gray-200"
          }`}
          style={{
            paddingLeft: showFull ? "0.5rem" : "0.25rem",
            paddingRight: showFull ? "0.5rem" : "0.25rem",
          }}
        >
          <button
            onClick={handleLogout}
            className={`group relative flex items-center h-11 sm:h-12 w-full rounded-full px-3 transition-all duration-200 ${
              showFull ? "justify-start" : "justify-center"
            } text-red-400 hover:bg-red-500 hover:text-white active:scale-95`}
            aria-label="Logout"
          >
            <LogOut className="h-5 w-5 shrink-0 transition-transform duration-200 group-hover:scale-110" />

            {showFull && (
              <span className="ml-3 text-sm sm:text-base font-medium transition-all duration-300">
                Logout
              </span>
            )}

            {/* Desktop Tooltip (when collapsed) */}
            {!showFull && (
              <span className="absolute left-full ml-4 rounded-md bg-red-500 px-3 py-1.5 text-xs sm:text-sm text-white whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none z-50 shadow-lg">
                Logout
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export default SponsorSidebar;