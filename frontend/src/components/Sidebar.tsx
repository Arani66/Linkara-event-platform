// Sidebar.tsx
import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  Home,
  Building2,
  BadgeDollarSign,
  Users,
  LogOut,
  ChevronFirst,
  ChevronLast,
  Menu,
  X,
} from "lucide-react";
import logo from "../assets/new_linkara_logo.png";
import { useTheme } from "../App";

type MenuItem = {
  label: string;
  path: string;
  icon: React.ElementType;
};

interface SidebarProps {
  onWidthChange?: (width: number) => void;
}

const menuItems: MenuItem[] = [
  { label: "Home", path: "/user/home", icon: Home },
  { label: "Communities", path: "/user/communities", icon: Users },
  { label: "Sponsors", path: "/user/sponsors", icon: Building2 },
  //{ label: "Sponsorship", path: "/user/sponsorship", icon: BadgeDollarSign },
];

const Sidebar: React.FC<SidebarProps> = ({ onWidthChange }) => {
  const [collapsed, setCollapsed] = useState(false); // desktop collapse
  const [mobileOpen, setMobileOpen] = useState(false); // mobile open/close
  const { isDarkMode } = useTheme();

  // Notify parent about sidebar width (desktop only)
  useEffect(() => {
    onWidthChange?.(collapsed ? 80 : 256);
  }, [collapsed, onWidthChange]);

  // Lock scroll when mobile menu is open
  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
  }, [mobileOpen]);

  // Reset mobileOpen when switching to desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMobileOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const handleLogout = () => {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
  };
  const bgColor = isDarkMode ? "bg-gray-900" : "bg-white";
  const textColor = isDarkMode ? "text-gray-200" : "text-[#04445F]";
  const hoverBg = isDarkMode ? "hover:bg-gray-800" : "hover:bg-primary";
  const activeBg = isDarkMode ? "bg-gray-800" : "bg-primary";
  const tooltipBg = isDarkMode ? "bg-gray-700" : "bg-primary";
  const borderColor = isDarkMode
    ? "border-r border-gray-700"
    : "border-r border-gray-200";

  // Show full content for mobile open or desktop not collapsed
  const showFull = mobileOpen || !collapsed;

  return (
    <>
      {/* MOBILE MENU BUTTON */}
      {!mobileOpen && (
        <button
          className={`md:hidden fixed top-4 left-4 z-50 rounded-lg p-2 text-white ${
            isDarkMode ? "bg-gray-800" : "bg-primary"
          }`}
          onClick={() => setMobileOpen(true)}
        >
          <Menu />
        </button>
      )}

      {/* MOBILE OVERLAY */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed md:relative top-0 left-0 z-50
          flex h-screen flex-col ${bgColor} ${borderColor}
          transition-all duration-300 ease-in-out
          ${mobileOpen ? "w-64 translate-x-0" : "-translate-x-full w-64"}
          ${collapsed ? "md:w-20" : "md:w-64"} md:translate-x-0
        `}
      >
        {/* HEADER */}
        <div
          className={`flex items-center h-16 transition-all ${
            showFull ? "justify-between px-4" : "justify-center px-2"
          }`}
        >
          {/* LOGO */}
          <img
            src={logo}
            alt="Linkara"
            className={`shrink-0 object-contain transition-all duration-300 ${
              showFull ? "opacity-100 w-40 h-12" : "opacity-0 w-0"
            }`}
          />

          {/* DESKTOP COLLAPSE CHEVRON */}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`hidden md:flex shrink-0 items-center justify-center h-8 w-8 rounded-lg transition hover:bg-primary hover:text-white ${textColor}`}
          >
            {collapsed ? <ChevronLast size={18} /> : <ChevronFirst size={18} />}
          </button>

          {/* MOBILE CLOSE X */}
          {mobileOpen && (
            <button
              onClick={() => setMobileOpen(false)}
              className={`md:hidden shrink-0 flex items-center justify-center h-8 w-8 rounded-lg transition hover:bg-primary hover:text-white ${textColor}`}
            >
              <X size={18} />
            </button>
          )}
        </div>

        {/* MENU */}
        <nav className="flex-1 space-y-2 px-2 py-4">
          {menuItems.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={label}
              to={path}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `group relative flex items-center h-12 rounded-full px-3 transition-all duration-300 ${
                  showFull ? "justify-start" : "justify-center"
                } ${isActive ? `${activeBg} text-white` : `${textColor} ${hoverBg}`} hover:text-white`
              }
            >
              <Icon className="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
              {showFull && <span className="ml-3 transition-all duration-300">{label}</span>}

              {/* TOOLTIP */}
              {!showFull && (
                <span
                  className={`absolute left-full ml-4 rounded-md px-3 py-1 text-sm ${tooltipBg} text-white whitespace-nowrap opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none z-50`}
                >
                  {label}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* LOGOUT */}
        <div className="px-2 py-4">
          <button
            onClick={handleLogout}
            className={`group relative flex items-center h-12 w-full rounded-full px-3 transition-all duration-300 ${
              showFull ? "justify-start" : "justify-center"
            } text-red-400 hover:bg-red-500 hover:text-white`}
          >
            <LogOut className="h-5 w-5 shrink-0 transition-transform group-hover:scale-110" />
            {showFull && <span className="ml-3 transition-all duration-300">Logout</span>}

            {!showFull && (
              <span className="absolute left-full ml-4 rounded-md bg-red-500 px-3 py-1 text-sm text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 pointer-events-none">
                Logout
              </span>
            )}
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
