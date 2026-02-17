// AdminTopbar.tsx
import React, { useEffect, useRef, useState, forwardRef } from "react";
import {
  Search,
  HelpCircle,
  Bell,
  Settings,
  CircleUser,
  Plus,
  Sun,
  Moon,
  MoreVertical,
  Calendar,
} from "lucide-react";
import { useTheme } from "../../App";
import NotificationDropdown from "../NotificationDropdown";
import type { JoinRequest } from "../../types/notification";

interface IconButtonProps {
  icon: React.ElementType;
  onClick?: () => void;
  badgeCount?: number;
  className?: string;
}

const IconButton: React.FC<IconButtonProps> = ({
  icon: Icon,
  onClick,
  badgeCount,
  className = "",
}) => {
  const { isDarkMode } = useTheme();
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-full transition-all duration-200 relative ${
        isDarkMode
          ? "text-gray-200 hover:bg-gray-700"
          : "text-[#04445F] hover:bg-[#E2E8F0]"
      } ${className}`}
    >
      <Icon size={20} className="sm:w-6 sm:h-6" />
      {badgeCount && badgeCount > 0 && (
        <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 text-[9px] sm:text-[10px] font-bold bg-red-500 text-white rounded-full flex items-center justify-center border-2 border-white dark:border-gray-900">
          {badgeCount > 99 ? "99+" : badgeCount}
        </span>
      )}
    </button>
  );
};

interface AdminTopbarProps {
  searchText?: string;
  setSearchText?: (text: string) => void;
  onSearch?: (query: string) => void;
  showCreateButton?: boolean;
  onCreateClick?: () => void;
  onCreate?: () => void;
  createBtnRef?: React.Ref<HTMLButtonElement>;
  notifications?: JoinRequest[];
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
  onHelp?: () => void;
  onNotifications?: () => void;
  onSettings?: () => void;
  title?: string;
  setIsRightPanelOpen?: (open: boolean) => void;
}

const AdminTopbar = forwardRef(
  (
    {
      searchText = "",
      setSearchText = () => {},
      onSearch,
      showCreateButton = false,
      onCreateClick,
      onCreate,
      createBtnRef,
      notifications = [],
      onAccept,
      onReject,
      onHelp,
      onNotifications,
      onSettings,
      title,
      setIsRightPanelOpen = () => {},
    }: AdminTopbarProps,
    ref: React.ForwardedRef<HTMLDivElement>,
  ) => {
    const { isDarkMode, toggleTheme } = useTheme();
    const [notifOpen, setNotifOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const notifRef = useRef<HTMLDivElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        if (notifRef.current && !notifRef.current.contains(target)) {
          setNotifOpen(false);
        }
        if (mobileMenuRef.current && !mobileMenuRef.current.contains(target)) {
          setMobileMenuOpen(false);
        }
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const unreadCount = notifications.length;

    return (
      <div
        ref={ref}
        className={`flex items-center justify-between w-full h-14 sm:h-16 px-3 sm:px-4 md:px-6 border-b transition-colors relative z-20 ${
          isDarkMode
            ? "bg-gray-900 border-gray-700"
            : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0">
          <div className="hidden sm:flex items-center flex-1 min-w-0">
            <div
              className={`flex items-center rounded-full px-3 md:px-4 py-2 border shadow-sm flex-1 transition-all duration-200 ${
                isDarkMode
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-slate-200"
              } focus-within:!border-blue-500 focus-within:!ring-2 focus-within:!ring-blue-400`}
            >
              <Search
                className={`w-4 h-4 md:w-5 md:h-5 flex-shrink-0 ${
                  isDarkMode ? "text-gray-300" : "text-[#04445F]"
                }`}
              />
              <input
                type="text"
                placeholder={title ? `Search ${title}` : "Search"}
                value={searchText}
                onChange={(e) => {
                  setSearchText(e.target.value);
                  onSearch?.(e.target.value);
                }}
                className={`ml-2 md:ml-3 w-full h-7 md:h-8 bg-transparent border-none outline-none text-sm placeholder-gray-400 ${
                  isDarkMode
                    ? "text-gray-200 placeholder-gray-500"
                    : "text-[#04445F]"
                }`}
              />
            </div>
          </div>

          {showCreateButton && (
            <div className="hidden md:flex flex-shrink-0">
              <button
                ref={createBtnRef}
                onClick={onCreate || onCreateClick}
                className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-sm transition-all ${
                  isDarkMode
                    ? "bg-gray-700 hover:bg-gray-600 text-white"
                    : "bg-[#04445F] hover:bg-[#03364D] text-white"
                }`}
              >
                <Plus size={20} />
                <span className="text-sm font-medium">Create</span>
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
          <IconButton icon={isDarkMode ? Sun : Moon} onClick={toggleTheme} />

          <div className="hidden md:flex items-center gap-2">
            <IconButton icon={HelpCircle} onClick={onHelp} />

            <div ref={notifRef} className="relative">
              <IconButton
                icon={Bell}
                onClick={() => setNotifOpen(!notifOpen)}
                badgeCount={unreadCount > 0 ? unreadCount : undefined}
              />
              {notifOpen && (
                <NotificationDropdown
                  requests={notifications}
                  onAccept={onAccept}
                  onReject={onReject}
                  onClose={() => setNotifOpen(false)}
                />
              )}
            </div>

            <IconButton icon={Settings} onClick={onSettings} />
            <IconButton icon={CircleUser} />
          </div>

          <div className="md:hidden relative" ref={mobileMenuRef}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-full transition-all duration-200 ${
                isDarkMode
                  ? "text-gray-200 hover:bg-gray-700"
                  : "text-[#04445F] hover:bg-[#E2E8F0]"
              }`}
            >
              <MoreVertical size={22} />
            </button>

            {mobileMenuOpen && (
              <div
                className={`absolute right-0 mt-2 w-56 rounded-lg shadow-xl border z-50 overflow-hidden ${
                  isDarkMode
                    ? "bg-gray-800 border-gray-700"
                    : "bg-white border-gray-200"
                }`}
              >
                <div className="py-2">
                  {showCreateButton && (
                    <button
                      onClick={onCreate || onCreateClick}
                      className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
                        isDarkMode
                          ? "hover:bg-gray-700 text-gray-200"
                          : "hover:bg-gray-100 text-gray-800"
                      }`}
                    >
                      <Plus size={18} />
                      <span>Create</span>
                    </button>
                  )}
                  <button
                    onClick={() => {
                      setIsRightPanelOpen(true);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
                      isDarkMode
                        ? "hover:bg-gray-700 text-gray-200"
                        : "hover:bg-gray-100 text-gray-800"
                    }`}
                  >
                    <Calendar size={18} />
                    <span>Calendar</span>
                  </button>
                  <button
                    onClick={onHelp}
                    className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
                      isDarkMode
                        ? "hover:bg-gray-700 text-gray-200"
                        : "hover:bg-gray-100 text-gray-800"
                    }`}
                  >
                    <HelpCircle size={18} />
                    <span>Help</span>
                  </button>
                  <button
                    onClick={onNotifications}
                    className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
                      isDarkMode
                        ? "hover:bg-gray-700 text-gray-200"
                        : "hover:bg-gray-100 text-gray-800"
                    }`}
                  >
                    <Bell size={18} />
                    <span>Notifications</span>
                  </button>
                  <button
                    onClick={onSettings}
                    className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
                      isDarkMode
                        ? "hover:bg-gray-700 text-gray-200"
                        : "hover:bg-gray-100 text-gray-800"
                    }`}
                  >
                    <Settings size={18} />
                    <span>Settings</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  },
);

AdminTopbar.displayName = "AdminTopbar";

export default AdminTopbar;
