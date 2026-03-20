// TopBar.tsx
import React, { useState, useRef, useEffect, forwardRef } from "react";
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
} from "lucide-react";
import { useTheme } from "../App";
import NotificationDropdown from "./community/notification/NotificationDropdown";
import type { JoinRequest } from "../types/notification";
import { useNavigate } from "react-router-dom";
import { USER_UPDATED_EVENT } from "../api/auth.api";

interface IconButtonProps {
  icon: React.ElementType;
  onClick?: () => void;
}

const IconButton: React.FC<IconButtonProps> = ({ icon: Icon, onClick }) => {
  const { isDarkMode } = useTheme();
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-full transition-all duration-200
        ${
          isDarkMode
            ? "text-gray-200 hover:bg-gray-700"
            : "text-[#04445F] hover:bg-[#E2E8F0] hover:text-[#4CAF50]"
        }`}
    >
      <Icon size={24} />
    </button>
  );
};

interface TopBarProps {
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
  onProfileClick?: () => void;
  profileRoute?: string;
  title?: string;
  // NEW: Mobile RightPanel state
  setIsRightPanelOpen?: (open: boolean) => void;
}

const TopBar = forwardRef<HTMLDivElement, TopBarProps>(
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
      onProfileClick,
      profileRoute,
      title = "Dashboard",
      setIsRightPanelOpen = () => {},
    },
    ref,
  ) => {
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [notifOpen, setNotifOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
    const [userInfo, setUserInfo] = useState({
      name: "User",
      profileImageUrl: "",
    });

    const notifRef = useRef<HTMLDivElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const refreshUserInfo = () => {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        setUserInfo({
          name: user.full_name || user.first_name || "User",
          profileImageUrl: user.profile_image_url || "",
        });
        setAvatarLoadFailed(false);
      };

      refreshUserInfo();
      window.addEventListener(USER_UPDATED_EVENT, refreshUserInfo);
      window.addEventListener("storage", refreshUserInfo);
      return () => {
        window.removeEventListener(USER_UPDATED_EVENT, refreshUserInfo);
        window.removeEventListener("storage", refreshUserInfo);
      };
    }, []);

    const getCurrentUserRole = () => {
      try {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        return {
          role: String(user.role || "").toLowerCase(),
          isAdmin: Boolean(user.isAdmin),
        };
      } catch {
        return { role: "", isAdmin: false };
      }
    };

    const handleProfileNavigation = () => {
      if (onProfileClick) {
        onProfileClick();
        return;
      }

      const { role, isAdmin } = getCurrentUserRole();
      const isVolunteerRelated = !isAdmin && (role === "volunteer" || role === "user" || role === "");

      if (isVolunteerRelated) {
        navigate("/volunteer/profile");
        return;
      }

      if (profileRoute) {
        navigate(profileRoute);
      }
    };

    // Close dropdowns when clicking outside
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          notifRef.current &&
          !notifRef.current.contains(event.target as Node)
        ) {
          setNotifOpen(false);
        }
        if (
          mobileMenuRef.current &&
          !mobileMenuRef.current.contains(event.target as Node)
        ) {
          setMobileMenuOpen(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    return (
      <div
        ref={ref}
        className={`flex items-center justify-between w-full h-16 px-4 md:px-6 border-b transition-colors
          ${
            isDarkMode
              ? "bg-gray-900 border-gray-700"
              : "bg-white border-slate-200"
          }`}
      >
        {/* LEFT */}
        <div className="flex items-center flex-1 min-w-0 gap-2 md:gap-4">
          {/* Search */}
          <div
            className={`flex items-center rounded-full px-4 py-2 shadow-sm border flex-1 min-w-0
              ${
                isDarkMode
                  ? "bg-gray-900 border-gray-700"
                  : "bg-white border-slate-200"
              }`}
          >
            <Search
              className={`w-5 h-5 ${
                isDarkMode ? "text-gray-300" : "text-[#04445F]"
              }`}
            />
            <input
              type="text"
              placeholder="Search"
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                onSearch?.(e.target.value);
              }}
              className={`ml-3 w-full h-8 bg-transparent border-none outline-none placeholder-gray-400
                ${
                  isDarkMode
                    ? "text-gray-200 placeholder-gray-500"
                    : "text-[#04445F]"
                }`}
            />
          </div>

          {/* Desktop Create */}
          {showCreateButton && (
            <div className="hidden md:flex flex-shrink-0 mr-20">
              <button
                ref={createBtnRef}
                onClick={onCreate || onCreateClick}
                className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-sm
                  ${
                    isDarkMode
                      ? "bg-gray-700 hover:bg-gray-600 text-white"
                      : "bg-[#04445F] hover:bg-[#03364D] text-white"
                  }`}
              >
                <Plus size={20} />
                <span>Create</span>
              </button>
            </div>
          )}
        </div>

        {/* RIGHT */}
        <div className="flex items-center gap-2 md:gap-3">
          <IconButton icon={isDarkMode ? Sun : Moon} onClick={toggleTheme} />

          {/* Desktop Icons */}
          <div className="hidden md:flex items-center gap-2">
            <IconButton icon={HelpCircle} onClick={onHelp} />

            {/* Desktop Notifications */}
            <div ref={notifRef} className="relative">
              <button
                onClick={() => setNotifOpen(!notifOpen)}
                className={`p-2 rounded-full relative
                  ${
                    isDarkMode
                      ? "text-gray-200 hover:bg-gray-700"
                      : "text-[#04445F] hover:bg-[#E2E8F0]"
                  }`}
              >
                <Bell size={24} />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 text-xs bg-red-500 text-white rounded-full flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && notifications.length > 0 && (
                <NotificationDropdown
                  requests={notifications}
                  onAccept={onAccept}
                  onReject={onReject}
                  onClose={() => setNotifOpen(false)}
                />
              )}
            </div>

            <IconButton icon={Settings} onClick={onSettings} />
            <button
              onClick={handleProfileNavigation}
              className={`p-2 rounded-full transition-all duration-200 ${
                isDarkMode
                  ? "text-gray-200 hover:bg-gray-700"
                  : "text-[#04445F] hover:bg-[#E2E8F0]"
              }`}
              aria-label="Open profile"
              title={userInfo.name}
            >
              {userInfo.profileImageUrl && !avatarLoadFailed ? (
                <img
                  src={userInfo.profileImageUrl}
                  alt={userInfo.name}
                  className="w-6 h-6 rounded-full object-cover"
                  onError={() => setAvatarLoadFailed(true)}
                />
              ) : (
                <CircleUser size={24} />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden relative" ref={mobileMenuRef}>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`p-2 rounded-full
                ${
                  isDarkMode
                    ? "text-gray-200 hover:bg-gray-700"
                    : "text-[#04445F] hover:bg-[#E2E8F0]"
                }`}
            >
              <MoreVertical size={24} />
            </button>

            {mobileMenuOpen && (
              <div
                className={`absolute right-0 mt-2 w-48 rounded-md shadow-lg z-50
                  ${
                    isDarkMode
                      ? "bg-gray-800 text-gray-200"
                      : "bg-white text-[#04445F]"
                  }`}
              >
                {showCreateButton && (
                  <button
                    onClick={onCreate || onCreateClick}
                    className="w-full px-4 py-2 flex items-center gap-2 hover:bg-gray-700 hover:text-white"
                  >
                    <Plus size={18} />
                    <span>Create</span>
                  </button>
                )}

                {/* NEW: Open RightPanel on mobile */}
                <button
                  onClick={() => {
                    setIsRightPanelOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 flex items-center gap-2 hover:bg-gray-700 hover:text-white"
                >
                  <Sun size={18} />
                  <span>Calendar</span>
                </button>

                <button
                  onClick={onHelp}
                  className="w-full px-4 py-2 flex items-center gap-2 hover:bg-gray-700 hover:text-white"
                >
                  <HelpCircle size={18} />
                  <span>Help</span>
                </button>

                {/* Mobile Notifications */}
                <div className="relative">
                  <button
                    onClick={() => setNotifOpen(!notifOpen)}
                    className="w-full px-4 py-2 flex items-center gap-2 hover:bg-gray-700 hover:text-white"
                  >
                    <Bell size={18} />
                    <span>Notifications</span>
                    {notifications.length > 0 && (
                      <span className="ml-auto text-xs bg-red-500 text-white w-4 h-4 rounded-full flex items-center justify-center">
                        {notifications.length}
                      </span>
                    )}
                  </button>

                  {notifOpen && notifications.length > 0 && (
                    <div
                      className="absolute top-full right-0 mt-1 z-50"
                      style={{ width: "min(256px, calc(100vw - 32px))" }}
                      onMouseDown={(e) => e.stopPropagation()}
                    >
                      <NotificationDropdown
                        requests={notifications}
                        onAccept={onAccept}
                        onReject={onReject}
                        onClose={() => setNotifOpen(false)}
                      />
                    </div>
                  )}
                </div>

                <button
                  onClick={onSettings}
                  className="w-full px-4 py-2 flex items-center gap-2 hover:bg-gray-700 hover:text-white"
                >
                  <Settings size={18} />
                  <span>Settings</span>
                </button>

                <button
                  onClick={() => {
                    handleProfileNavigation();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full px-4 py-2 flex items-center gap-2 hover:bg-gray-700 hover:text-white"
                >
                  <CircleUser size={18} />
                  <span>My Profile</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  },
);

export default TopBar;
