// CommunityTopBar.tsx
import React, { useState, useRef, useEffect, forwardRef } from "react";
import {
  Search,
  HelpCircle,
  Bell,
  Settings,
  CircleUser,
  Sun,
  Moon,
  MoreVertical,
  CheckCircle2,
  XCircle,
  Clock,
  LogOut,
  Menu,
  X,
  Calendar,
  Plus,
} from "lucide-react";
import { useTheme } from "../../App";
import { motion, AnimatePresence } from "framer-motion";
import type { JoinRequest, AppNotification } from "../../types/notification";
import { joinRequestAPI } from "../../api/joinRequest.api";
import { notificationAPI } from "../../api/notification.api";
import { useNavigate, useLocation } from "react-router-dom";
import MeetingSettingsModal from "./MeetingSettingsModal";
import CommunityProfileModal from "./CommunityProfileModal";
import { authAPI, USER_UPDATED_EVENT } from "../../api/auth.api";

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

const SearchBar: React.FC<{
  searchText: string;
  setSearchText: (text: string) => void;
  isDarkMode: boolean;
}> = ({ searchText, setSearchText, isDarkMode }) => (
  <div
    className={`flex items-center rounded-full px-3 md:px-4 py-2 border shadow-sm flex-1 transition-all duration-200 ${
      isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-slate-200"
    } focus-within:!border-blue-500 focus-within:!ring-2 focus-within:!ring-blue-400`}
  >
    <Search
      className={`w-4 h-4 md:w-5 md:h-5 flex-shrink-0 ${isDarkMode ? "text-gray-300" : "text-[#04445F]"}`}
    />
    <input
      type="text"
      placeholder="Search..."
      value={searchText}
      onChange={(e) => setSearchText(e.target.value)}
      className={`ml-2 md:ml-3 w-full h-7 md:h-8 bg-transparent border-none outline-none text-sm placeholder-gray-400 ${
        isDarkMode ? "text-gray-200 placeholder-gray-500" : "text-[#04445F]"
      }`}
      style={{ color: isDarkMode ? "white" : "black" }}
    />
  </div>
);

const NotificationPanel: React.FC<{
  notifications: JoinRequest[];
  sysNotifications: AppNotification[];
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
  onMarkRead?: (id: number) => void;
  onMarkAllRead?: () => void;
  isDarkMode: boolean;
  unreadCount: number;
  disableJoinRequestActions?: boolean;
}> = ({
  notifications,
  sysNotifications,
  onAccept,
  onReject,
  onMarkRead,
  onMarkAllRead,
  isDarkMode,
  unreadCount,
  disableJoinRequestActions = false,
}) => (
  <motion.div
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 10 }}
    className={`absolute right-0 mt-2 w-80 lg:w-96 rounded-xl shadow-xl border z-50 overflow-hidden ${
      isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
    }`}
  >
    <div
      className={`px-4 py-3 border-b flex justify-between items-center ${
        isDarkMode
          ? "border-gray-700/50 bg-gray-900/50 text-white"
          : "border-gray-200 bg-gray-50/50 text-[#04445F]"
      }`}
    >
      <span className="text-xs font-bold uppercase tracking-wider">
        Notifications
      </span>
      {/* Mark All Read Button */}
      {unreadCount > 0 && (
        <button
          onClick={onMarkAllRead}
          className={`text-[10px] font-bold hover:underline ${
            isDarkMode ? "text-blue-400" : "text-blue-600"
          }`}
        >
          Mark all read
        </button>
      )}
    </div>
    <div className="max-h-80 overflow-y-auto">
      {notifications.length === 0 && sysNotifications.length === 0 ? (
        <div className="p-8 text-center text-sm text-gray-500">
          No new notifications
        </div>
      ) : (
        <>
          {/* Join requests */}
          {notifications.slice(0, 3).map((n) => (
            <div
              key={`jr-${n.id}`}
              className={`p-4 border-b last:border-0 ${
                isDarkMode ? "border-gray-700" : "border-gray-200"
              }`}
            >
              <div className="flex gap-3">
                <div className="mt-1">
                  <CircleUser
                    size={16}
                    className={isDarkMode ? "text-blue-400" : "text-[#04445F]"}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={`text-xs font-bold leading-snug break-words ${
                      isDarkMode ? "text-gray-200" : "text-[#04445F]"
                    }`}
                  >
                    {n.name} wants to join
                  </p>
                  <span className="text-[10px] text-gray-500 mt-1 block">
                    {n.email}
                  </span>
                  {!disableJoinRequestActions && (
                    <div className="flex gap-2 mt-3">
                      <button
                        onClick={() => onAccept?.(n.id)}
                        className="flex-1 px-3 py-1.5 bg-green-600 text-white text-xs font-bold rounded-lg hover:bg-green-700 transition-colors"
                      >
                        <CheckCircle2 size={12} className="inline mr-1" />
                        Accept
                      </button>
                      <button
                        onClick={() => onReject?.(n.id)}
                        className="flex-1 px-3 py-1.5 bg-red-600 text-white text-xs font-bold rounded-lg hover:bg-red-700 transition-colors"
                      >
                        <XCircle size={12} className="inline mr-1" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* System/meeting notifications at the top */}
          {sysNotifications
            .filter((n) => n.type !== "JOIN_REQUEST")
            .slice(0, 5)
            .map((n) => {
              const isMeeting = n.type === "meeting";
              const formattedTime = new Date(n.created_at).toLocaleString([], {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });
              return (
                <div
                  key={`sys-${n.id}`}
                  onClick={() => !n.is_read && onMarkRead?.(n.id)}
                  className={`p-4 border-b last:border-0 cursor-pointer ${
                    isDarkMode ? "border-gray-700" : "border-gray-200"
                  } ${!n.is_read ? (isDarkMode ? "bg-gray-700/50" : "bg-blue-50/60") : ""}`}
                >
                  <div className="flex gap-3 items-start">
                    <div className="mt-0.5 flex-shrink-0">
                      {isMeeting ? (
                        <Calendar size={16} className="text-blue-400" />
                      ) : (
                        <Clock size={16} className="text-amber-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p
                        className={`text-xs leading-snug ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}
                      >
                        {n.message}
                      </p>
                      <span className="text-[10px] text-gray-400 mt-1 block">
                        {formattedTime}
                      </span>
                    </div>
                    {!n.is_read && (
                      <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1" />
                    )}
                  </div>
                </div>
              );
            })}

          {notifications.length > 3 && (
            <div
              className={`p-3 text-center border-t ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}
            >
              <button
                onClick={() => {
                  console.log("Navigate to full requests page");
                }}
                className={`text-xs font-bold hover:underline ${isDarkMode ? "text-blue-400" : "text-blue-600"}`}
              >
                View all {notifications.length} requests
              </button>
            </div>
          )}
        </>
      )}
    </div>
  </motion.div>
);

const ProfileDropdown: React.FC<{
  isDarkMode: boolean;
  onLogout: () => void;
  onOpenMeeting: () => void;
  onOpenProfile: () => void;
}> = ({ isDarkMode, onLogout, onOpenMeeting, onOpenProfile }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    className={`absolute right-0 mt-40 w-48 rounded-lg shadow-xl border z-50 overflow-hidden ${
      isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
    }`}
  >
    <div className="py-2">
      <button
        onClick={onOpenProfile}
        className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors ${
          isDarkMode
            ? "hover:bg-gray-700 text-gray-200"
            : "hover:bg-gray-100 text-[#04445F]"
        }`}
      >
        <CircleUser size={16} /> My Profile
      </button>

      <button
        onClick={onOpenMeeting}
        className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors ${
          isDarkMode
            ? "hover:bg-gray-700 text-gray-200"
            : "hover:bg-gray-100 text-[#04445F]"
        }`}
      >
        <Settings size={16} /> Meeting
      </button>

      <div
        className={`h-px my-1 ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`}
      />
      <button
        onClick={onLogout}
        className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 text-red-500 transition-colors ${
          isDarkMode ? "hover:bg-red-500/10" : "hover:bg-red-50"
        }`}
      >
        <LogOut size={16} /> Log Out
      </button>
    </div>
  </motion.div>
);

const MobileMenu: React.FC<{
  isDarkMode: boolean;
  unreadCount: number;
  onNotificationClick: () => void;
  onRightPanelClick: () => void;
  onCreateClick?: () => void;
  showCreateButton?: boolean;
  onLogout: () => void;
  currentPage: string;
  onOpenMeeting: () => void;
  onOpenProfile: () => void;
}> = ({
  isDarkMode,
  unreadCount,
  onNotificationClick,
  onRightPanelClick,
  onCreateClick,
  showCreateButton,
  onLogout,
  currentPage,
  onOpenMeeting,
  onOpenProfile,
}) => {
  const navigate = useNavigate();

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={`absolute right-0 mt-2 w-56 rounded-lg shadow-xl border z-50 overflow-hidden ${
        isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      }`}
    >
      <div className="py-2">
        {showCreateButton && (
          <button
            onClick={() => {
              if (currentPage.includes("proposal")) {
                navigate("/communityadmin/proposal/create-proposal");
              } else {
                onCreateClick?.();
              }
            }}
            className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
              isDarkMode
                ? "hover:bg-gray-700 text-gray-200"
                : "hover:bg-gray-100 text-[#04445F]"
            }`}
          >
            <Plus size={18} />
            <span className="font-bold">
              {currentPage.includes("proposal") ? "Create Proposal" : "Create"}
            </span>
          </button>
        )}
        <button
          onClick={onNotificationClick}
          className={`w-full px-4 py-2.5 flex items-center justify-between transition-colors ${
            isDarkMode
              ? "hover:bg-gray-700 text-gray-200"
              : "hover:bg-gray-100 text-[#04445F]"
          }`}
        >
          <div className="flex items-center gap-3">
            <Bell size={18} className={isDarkMode ? "" : "text-[#04445F]"} />
            <span className="text-sm font-bold">Join Requests</span>
          </div>
          {unreadCount > 0 && (
            <span className="ml-2 px-2 py-0.5 text-xs font-bold bg-red-500 text-white rounded-full">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
        <button
          onClick={onRightPanelClick}
          className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
            isDarkMode
              ? "hover:bg-gray-700 text-gray-200"
              : "hover:bg-gray-100 text-[#04445F]"
          }`}
        >
          <Calendar size={18} className={isDarkMode ? "" : "text-[#04445F]"} />
          <span className="font-bold">Calendar</span>
        </button>
        <button
          onClick={onOpenProfile}
          className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
            isDarkMode
              ? "hover:bg-gray-700 text-gray-200"
              : "hover:bg-gray-100 text-[#04445F]"
          }`}
        >
          <CircleUser
            size={18}
            className={isDarkMode ? "" : "text-[#04445F]"}
          />
          <span className="font-bold">My Profile</span>
        </button>

        <button
          className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
            isDarkMode
              ? "hover:bg-gray-700 text-gray-200"
              : "hover:bg-gray-100 text-[#04445F]"
          }`}
        >
          <HelpCircle
            size={18}
            className={isDarkMode ? "" : "text-[#04445F]"}
          />
          <span className="font-bold">Help</span>
        </button>

        <button
          onClick={() => {
            onOpenMeeting();
          }}
          className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
            isDarkMode
              ? "hover:bg-gray-700 text-gray-200"
              : "hover:bg-gray-100 text-[#04445F]"
          }`}
        >
          <Settings size={18} className={isDarkMode ? "" : "text-[#04445F]"} />
          <span className="font-bold">Meeting</span>
        </button>
        <div
          className={`h-px my-2 ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`}
        />
        <button
          onClick={onLogout}
          className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 text-red-500 transition-colors ${
            isDarkMode ? "hover:bg-red-500/10" : "hover:bg-red-50"
          }`}
        >
          <LogOut size={18} />
          <span className="font-bold">Sign Out</span>
        </button>
      </div>
    </motion.div>
  );
};

interface TopBarProps {
  searchText?: string;
  setSearchText?: (text: string) => void;
  showCreateButton?: boolean;
  onCreateClick?: () => void;
  notifications?: JoinRequest[];
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
  disableJoinRequestActions?: boolean;
  setIsRightPanelOpen?: (open: boolean) => void;
  isSidebarOpen?: boolean;
  onSidebarToggle?: () => void;
}

const CommunityTopBar = forwardRef(
  (
    {
      searchText = "",
      setSearchText = () => {},
      showCreateButton = false,
      onCreateClick = () => {},
      notifications = [],
      onAccept,
      onReject,
      disableJoinRequestActions = false,
      setIsRightPanelOpen = () => {},
      isSidebarOpen = false,
      onSidebarToggle = () => {},
    }: TopBarProps,
    ref: React.ForwardedRef<HTMLDivElement>,
  ) => {
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [meetingOpen, setMeetingOpen] = useState(false);
    const [profileModalOpen, setProfileModalOpen] = useState(false);
    const [profileUploadError, setProfileUploadError] = useState<string | null>(null);
    const [profileUploadSuccess, setProfileUploadSuccess] = useState<string | null>(null);
    const [isProfileUploading, setIsProfileUploading] = useState(false);

    const [joinRequests, setJoinRequests] =
      useState<JoinRequest[]>(notifications);
    const [sysNotifications, setSysNotifications] = useState<AppNotification[]>(
      [],
    );
    const [sysUnreadCount, setSysUnreadCount] = useState(0);

    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
      const fetchRequests = async () => {
        try {
          // The API helper automatically unwraps the JSON
          const requests = await joinRequestAPI.getAll();

          if (Array.isArray(requests)) {
            setJoinRequests(requests);
          }
        } catch (error) {
          console.error("Failed to fetch requests", error);
        }
      };
      fetchRequests();
    }, []);

    // Fetch system notifications (meeting bookings etc.) with polling
    useEffect(() => {
      const fetchNotifications = async () => {
        try {
          const notifs = await notificationAPI.getAll();

          // Filter out the join request spam
          const pureSysNotifs = notifs.filter(
            (n: any) => n.type !== "JOIN_REQUEST",
          );

          // Now, only save the REAL notifications to state
          setSysNotifications(pureSysNotifs);

          // And the badge will only count the REAL unread notifications!
          setSysUnreadCount(
            pureSysNotifs.filter((n: any) => !n.is_read).length,
          );
        } catch (e) {
          console.error("Failed to fetch notifications", e);
        }
      };

      fetchNotifications();
      const interval = setInterval(fetchNotifications, 30000);
      return () => clearInterval(interval);
    }, []);

    const handleMarkRead = async (id: number) => {
      try {
        await notificationAPI.markAsRead(id);
        setSysNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, is_read: true } : n)),
        );
        setSysUnreadCount((prev) => Math.max(0, prev - 1));
      } catch (e) {
        console.error("Failed to mark notification read", e);
      }
    };

    const handleMarkAllRead = async () => {
      try {
        await notificationAPI.markAllAsRead();
        setSysNotifications((prev) =>
          prev.map((n) => ({ ...n, is_read: true }))
        );
        setSysUnreadCount(0);
      } catch (e) {
        console.error("Failed to mark all notifications read", e);
      }
    };

    useEffect(() => {
      setJoinRequests(notifications);
    }, [notifications]);

    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        const target = event.target as Node;
        if (notifRef.current && !notifRef.current.contains(target))
          setNotifOpen(false);
        if (profileRef.current && !profileRef.current.contains(target))
          setProfileOpen(false);
        if (mobileMenuRef.current && !mobileMenuRef.current.contains(target))
          setMobileMenuOpen(false);
        if (searchRef.current && !searchRef.current.contains(target))
          setSearchOpen(false);
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Delegate to parent — CommunityAdminHomePage handles the API call
    const handleAcceptRequest = (id: number) => {
      if (disableJoinRequestActions) {
        alert(
          "Main admin cannot approve or reject volunteer/user join requests from community preview.",
        );
        return;
      }

      setJoinRequests((prev) => prev.filter((req) => req.id !== id));
      onAccept?.(id);
    };

    const handleRejectRequest = (id: number) => {
      if (disableJoinRequestActions) {
        alert(
          "Main admin cannot approve or reject volunteer/user join requests from community preview.",
        );
        return;
      }

      // 1. Stop and ask for confirmation FIRST!
      const isConfirmed = window.confirm(
        "Are you sure you want to reject this request? \n\nWarning: This will permanently block this user from ever requesting to join this community again.",
      );

      // 2. If they click "Cancel", stop everything. Don't remove it, don't tell the backend.
      if (!isConfirmed) return;

      // 3. If they click "OK", instantly hide the notification from the screen (Optimistic UI)
      setJoinRequests((prev) => prev.filter((req) => req.id !== id));

      // 4. Tell the backend to officially ban them
      onReject?.(id);
    };

    const handleLogout = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    };

    const [userInfo, setUserInfo] = useState({
      name: "Community Admin",
      community: "IEEE Branch",
      clubName: "",
      email: "",
      profileImageUrl: "",
    });

    useEffect(() => {
      const refreshUserInfo = () => {
        const user = JSON.parse(localStorage.getItem("user") || "{}");
        setUserInfo({
          name: user.full_name || user.first_name || "Community Admin",
          community: user.club_name || user.community_name || "IEEE Branch",
          clubName: user.club_name || "",
          email: user.email || "",
          profileImageUrl: user.profile_image_url || "",
        });
      };

      refreshUserInfo();

      window.addEventListener(USER_UPDATED_EVENT, refreshUserInfo);
      window.addEventListener("storage", refreshUserInfo);
      return () => {
        window.removeEventListener(USER_UPDATED_EVENT, refreshUserInfo);
        window.removeEventListener("storage", refreshUserInfo);
      };
    }, []);

    const handleOpenProfile = async () => {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      const role = String(user.role || "").toLowerCase();

      if (role !== "community_admin") {
        setProfileOpen(false);
        setMobileMenuOpen(false);
        return;
      }

      setProfileUploadError(null);
      setProfileUploadSuccess(null);

      try {
        const currentUser = await authAPI.getCurrentUser();
        const stored = JSON.parse(localStorage.getItem("user") || "{}");
        const mergedUser = { ...stored, ...currentUser };
        localStorage.setItem("user", JSON.stringify(mergedUser));

        setUserInfo((prev) => ({
          ...prev,
          name: mergedUser.full_name || mergedUser.first_name || prev.name,
          clubName: mergedUser.club_name || prev.clubName,
          community: mergedUser.club_name || mergedUser.community_name || prev.community,
          email: mergedUser.email || prev.email,
          profileImageUrl: mergedUser.profile_image_url || "",
        }));
      } catch (error) {
        console.error("Failed to refresh current user before opening profile", error);
      }

      setProfileOpen(false);
      setMobileMenuOpen(false);
      setProfileModalOpen(true);
    };

    const handleProfileImageUpload = async (file: File) => {
      try {
        setProfileUploadError(null);
        setProfileUploadSuccess(null);
        setIsProfileUploading(true);

        const updatedUser = await authAPI.uploadProfileImage(file);
        setUserInfo((prev) => ({
          ...prev,
          name: updatedUser.full_name || prev.name,
          clubName: updatedUser.club_name || prev.clubName,
          community: updatedUser.club_name || prev.community,
          email: updatedUser.email || prev.email,
          profileImageUrl: updatedUser.profile_image_url || "",
        }));
        setProfileUploadSuccess("Profile image updated successfully");
      } catch (error: any) {
        setProfileUploadError(error?.message || "Failed to upload profile image");
      } finally {
        setIsProfileUploading(false);
      }
    };

    const handleNotificationAction = (
      id: number,
      action: "accept" | "reject",
    ) => {
      if (action === "accept") {
        handleAcceptRequest(id);
      } else {
        handleRejectRequest(id);
      }
    };

    const unreadCount = joinRequests.length + sysUnreadCount;
    const avatarUrl = (() => {
      if (!userInfo.profileImageUrl) return "";
      if (userInfo.profileImageUrl.startsWith("http")) return userInfo.profileImageUrl;
      const uploadsBase = (import.meta.env.VITE_API_URL || "/api").replace(/\/api\/?$/, "");
      return `${uploadsBase}${userInfo.profileImageUrl}`;
    })();

    return (
      <div
        ref={ref}
        className={`flex items-center justify-between w-full h-14 sm:h-16 px-3 sm:px-4 md:px-6 border-b transition-colors relative z-20 ${
          isDarkMode
            ? "bg-gray-900 border-gray-700"
            : "bg-white border-slate-200"
        }`}
      >
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-xs lg:max-w-sm">
          <button
            onClick={onSidebarToggle}
            className={`md:hidden p-2 rounded-lg transition-all duration-200 active:scale-95 ${
              isDarkMode
                ? "text-gray-200 hover:bg-gray-700"
                : "text-[#04445F] hover:bg-[#E2E8F0]"
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={isSidebarOpen ? "close" : "menu"}
                initial={{ rotate: isSidebarOpen ? -90 : 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: isSidebarOpen ? 90 : -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
              </motion.div>
            </AnimatePresence>
          </button>

          <div className="hidden sm:flex items-center flex-1 min-w-0">
            <SearchBar
              searchText={searchText}
              setSearchText={setSearchText}
              isDarkMode={isDarkMode}
            />
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
          <div className="sm:hidden relative" ref={searchRef}>
            <IconButton
              icon={Search}
              onClick={() => setSearchOpen(!searchOpen)}
            />
            <AnimatePresence>
              {searchOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`fixed top-14 left-0 right-0 p-3 shadow-lg z-30 ${isDarkMode ? "bg-gray-900" : "bg-white"}`}
                >
                  <div
                    className={`flex items-center rounded-full px-4 py-2 border transition-all duration-200 focus-within:!border-blue-500 ${
                      isDarkMode
                        ? "bg-gray-800 border-gray-700"
                        : "bg-white border-slate-200"
                    }`}
                  >
                    <Search
                      className={`w-5 h-5 flex-shrink-0 ${isDarkMode ? "text-gray-300" : "text-[#04445F]"}`}
                    />
                    <input
                      type="text"
                      placeholder="Search..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      autoFocus
                      className={`ml-3 w-full h-8 bg-transparent border-none outline-none text-sm placeholder-gray-400 ${
                        isDarkMode ? "text-gray-200" : "text-[#04445F]"
                      }`}
                    />
                    <button
                      onClick={() => setSearchOpen(false)}
                      className="ml-2"
                    >
                      <X
                        size={20}
                        className={
                          isDarkMode ? "text-gray-400" : "text-gray-600"
                        }
                      />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {showCreateButton && (
            <button
              onClick={() => {
                if (location.pathname.includes("proposal")) {
                  navigate("/communityadmin/proposal/create-proposal");
                } else {
                  onCreateClick();
                }
              }}
              className={`hidden md:flex items-center gap-2 px-4 py-2 rounded-full shadow-sm transition-all flex-shrink-0 ml-6 mr-3 ${
                isDarkMode
                  ? "bg-gray-700 hover:bg-gray-600 text-white"
                  : "bg-[#04445F] hover:bg-[#03364D] text-white"
              }`}
            >
              <Plus size={20} />
              <span className="text-sm font-bold">Create</span>
            </button>
          )}

          <IconButton icon={isDarkMode ? Sun : Moon} onClick={toggleTheme} />

          <div className="hidden md:block xl:hidden">
            <IconButton
              icon={Calendar}
              onClick={() => setIsRightPanelOpen(true)}
            />
          </div>

          <div className="hidden md:flex items-center gap-2">
            <div ref={notifRef} className="relative">
              <IconButton
                icon={Bell}
                onClick={() => setNotifOpen(!notifOpen)}
                badgeCount={unreadCount > 0 ? unreadCount : undefined}
              />
              <AnimatePresence>
                {notifOpen && (
                  <NotificationPanel
                    notifications={joinRequests}
                    sysNotifications={sysNotifications}
                    onAccept={handleAcceptRequest}
                    onReject={handleRejectRequest}
                    onMarkRead={handleMarkRead}
                    onMarkAllRead={handleMarkAllRead}
                    isDarkMode={isDarkMode}
                    unreadCount={unreadCount}
                    disableJoinRequestActions={disableJoinRequestActions}
                  />
                )}
              </AnimatePresence>
            </div>

            <div
              ref={profileRef}
              className="relative flex items-center gap-2 lg:gap-3 pl-2 border-l ml-2"
              style={{
                borderColor: isDarkMode
                  ? "rgba(75, 85, 99, 0.3)"
                  : "rgba(203, 213, 225, 0.5)",
              }}
            >
              <div className="text-right cursor-default hidden lg:block">
                <p
                  className={`text-xs font-bold leading-none ${isDarkMode ? "text-white" : "text-[#04445F]"}`}
                >
                  {userInfo.name}
                </p>
                <span className="text-[10px] text-gray-500 font-medium">
                  {userInfo.community}
                </span>
              </div>
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className={`p-1 rounded-full border-2 transition-all hover:scale-105 ${
                  isDarkMode
                    ? "border-gray-700 text-gray-300 hover:border-gray-600"
                    : "border-slate-200 text-[#04445F] hover:border-slate-300"
                }`}
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={userInfo.name}
                    className="w-6 h-6 lg:w-7 lg:h-7 rounded-full object-cover"
                  />
                ) : (
                  <CircleUser size={24} className="lg:w-7 lg:h-7" />
                )}
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <ProfileDropdown
                    isDarkMode={isDarkMode}
                    onLogout={handleLogout}
                    onOpenProfile={handleOpenProfile}
                    onOpenMeeting={() => {
                      setProfileOpen(false);
                      setMeetingOpen(true);
                    }}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>

          <div className="md:hidden relative" ref={mobileMenuRef}>
            <IconButton
              icon={MoreVertical}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              badgeCount={unreadCount > 0 ? unreadCount : undefined}
            />
            <AnimatePresence>
              {mobileMenuOpen && (
                <MobileMenu
                  isDarkMode={isDarkMode}
                  unreadCount={unreadCount}
                  showCreateButton={showCreateButton}
                  onCreateClick={() => {
                    onCreateClick();
                    setMobileMenuOpen(false);
                  }}
                  onNotificationClick={() => {
                    setNotifOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  onRightPanelClick={() => {
                    setIsRightPanelOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  onLogout={handleLogout}
                  currentPage={location.pathname}
                  onOpenMeeting={() => {
                    setMobileMenuOpen(false);
                    setMeetingOpen(true);
                  }}
                  onOpenProfile={handleOpenProfile}
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="md:hidden fixed inset-0 bg-black/50 z-40"
                  onClick={() => setNotifOpen(false)}
                >
                  <motion.div
                    initial={{ x: "100%" }}
                    animate={{ x: 0 }}
                    exit={{ x: "100%" }}
                    transition={{ type: "tween" }}
                    className={`absolute right-0 top-0 bottom-0 w-full max-w-sm ${isDarkMode ? "bg-gray-900" : "bg-white"} shadow-2xl`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div
                      className={`px-4 py-4 border-b flex justify-between items-center ${
                        isDarkMode
                          ? "border-gray-700/50 bg-gray-800"
                          : "border-gray-200 bg-gray-50"
                      }`}
                    >
                      <span
                        className={`text-sm font-bold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}
                      >
                        Join Requests
                      </span>
                      <button onClick={() => setNotifOpen(false)}>
                        <X
                          size={20}
                          className={
                            isDarkMode ? "text-gray-400" : "text-[#04445F]"
                          }
                        />
                      </button>
                    </div>
                    <div className="overflow-y-auto h-full pb-20">
                      <NotificationPanel
                        notifications={joinRequests}
                        sysNotifications={sysNotifications}
                        onAccept={handleAcceptRequest}
                        onReject={handleRejectRequest}
                        onMarkRead={handleMarkRead}
                        onMarkAllRead={handleMarkAllRead}
                        isDarkMode={isDarkMode}
                        unreadCount={unreadCount}
                        disableJoinRequestActions={disableJoinRequestActions}
                      />
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <MeetingSettingsModal
          open={meetingOpen}
          onClose={() => setMeetingOpen(false)}
        />

        <CommunityProfileModal
          open={profileModalOpen}
          onClose={() => setProfileModalOpen(false)}
          user={{
            full_name: userInfo.name,
            email: userInfo.email,
            club_name: userInfo.clubName,
            profile_image_url: userInfo.profileImageUrl,
          }}
          onImageUpload={handleProfileImageUpload}
          isUploading={isProfileUploading}
          uploadError={profileUploadError}
          uploadSuccess={profileUploadSuccess}
        />
      </div>
    );
  },
);

CommunityTopBar.displayName = "CommunityTopBar";

export default CommunityTopBar;
