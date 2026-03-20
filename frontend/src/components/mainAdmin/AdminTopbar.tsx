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
  Menu,
  X,
  LogOut,
  Users,
  Trash2,
  Building2,
  Shield,
} from "lucide-react";
import { useTheme } from "../../App";
import AdminNotificationDropdown from "./AdminNotificationDropdown";
import type { AdminApprovalNotification } from "./AdminNotificationItem";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

interface AdminTopbarProps {
  searchText?: string;
  setSearchText?: (text: string) => void;
  onSearch?: (query: string) => void;
  showCreateButton?: boolean;
  showCalendarOption?: boolean;
  onCreateClick?: () => void;
  onCreate?: () => void;
  createBtnRef?: React.Ref<HTMLButtonElement>;
  notifications?: AdminApprovalNotification[];
  onNotificationClick?: (id: number) => void;
  onHelp?: () => void;
  onNotifications?: () => void;
  onSettings?: () => void;
  title?: string;
  setIsRightPanelOpen?: (open: boolean) => void;
  isSidebarOpen?: boolean;
  onSidebarToggle?: () => void;
  onUserSuspended?: () => void;
}

const ProfileDropdown: React.FC<{
  isDarkMode: boolean;
  onLogout: () => void;
}> = ({ isDarkMode, onLogout }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95, y: -10 }}
    animate={{ opacity: 1, scale: 1, y: 0 }}
    exit={{ opacity: 0, scale: 0.95, y: -10 }}
    transition={{ duration: 0.2 }}
    className={`absolute -right-2 sm:right-0 mt-2 sm:mt-96 w-72 max-w-[calc(100vw-1rem)] rounded-xl shadow-2xl border z-50 overflow-hidden backdrop-blur-sm ${
      isDarkMode 
        ? "bg-gradient-to-b from-gray-800 via-gray-800/95 to-gray-900 border-gray-700/50" 
        : "bg-gradient-to-b from-white via-gray-50/50 to-white border-gray-200/70"
    }`}
  >
    {/* Header with Admin Info */}
    <div className={`px-6 py-5 border-b ${isDarkMode ? "border-gray-700/50 bg-gray-800/50" : "border-gray-200/70 bg-gradient-to-r from-blue-50 to-transparent"}`}>
      <div className="flex items-center gap-3">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg ${
          isDarkMode 
            ? "bg-gradient-to-br from-blue-500 to-purple-600 text-white" 
            : "bg-gradient-to-br from-blue-400 to-purple-500 text-white"
        }`}>
          A
        </div>
        <div className="flex-1">
          <p className={`text-sm font-bold leading-tight ${isDarkMode ? "text-white" : "text-gray-900"}`}>
            Admin User
          </p>
          <p className={`text-xs ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
            Platform Administrator
          </p>
        </div>
      </div>
    </div>

    {/* Menu Items */}
    <div className={`py-2 ${isDarkMode ? "divide-gray-700/30" : "divide-gray-200/50"}`}>
      {[
        { icon: CircleUser, label: "My Profile", desc: "View profile" },
        { icon: Shield, label: "Security", desc: "Password & 2FA" },
        { icon: Settings, label: "Settings", desc: "Preferences" },
      ].map(({ icon: Icon, label, desc }) => (
        <button
          key={label}
          className={`w-full px-6 py-3 text-left text-sm flex items-start gap-3 transition-all duration-200 group ${
            isDarkMode
              ? "hover:bg-gray-700/40 text-gray-100"
              : "hover:bg-gray-100/80 text-gray-800"
          }`}
        >
          <div className={`mt-0.5 p-2 rounded-lg transition-colors ${
            isDarkMode
              ? "bg-gray-700/30 group-hover:bg-blue-500/20 text-gray-400 group-hover:text-blue-400"
              : "bg-gray-200/50 group-hover:bg-blue-100/70 text-gray-600 group-hover:text-blue-600"
          }`}>
            <Icon size={16} />
          </div>
          <div className="flex-1">
            <p className="font-medium">{label}</p>
            <p className={`text-xs ${isDarkMode ? "text-gray-500" : "text-gray-500"}`}>{desc}</p>
          </div>
        </button>
      ))}
    </div>

    {/* Divider */}
    <div className={`h-px ${isDarkMode ? "bg-gray-700/30" : "bg-gray-200/50"}`} />

    {/* Sign Out */}
    <div className="p-2">
      <button
        onClick={onLogout}
        className={`w-full px-4 py-3 text-sm font-medium flex items-center gap-3 rounded-lg transition-all duration-200 ${
          isDarkMode 
            ? "hover:bg-red-500/15 text-red-400 hover:text-red-300" 
            : "hover:bg-red-50/80 text-red-600 hover:text-red-700"
        }`}
      >
        <LogOut size={16} />
        <span>Sign Out</span>
      </button>
    </div>
  </motion.div>
);

const MobileMenu: React.FC<{
  isDarkMode: boolean;
  showCreateButton: boolean;
  showCalendarOption: boolean;
  unreadCount: number;
  onCreateClick: () => void;
  onNotificationsClick: () => void;
  onUsersClick: () => void;
  onProfileClick: () => void;
  onSettingsClick: () => void;
  onRightPanelClick: () => void;
  onHelpClick: () => void;
  onLogout: () => void;
}> = ({
  isDarkMode,
  showCreateButton,
  showCalendarOption,
  unreadCount,
  onCreateClick,
  onNotificationsClick,
  onUsersClick,
  onProfileClick,
  onSettingsClick,
  onRightPanelClick,
  onHelpClick,
  onLogout,
}) => (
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
          onClick={onCreateClick}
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
        onClick={onNotificationsClick}
        className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between transition-colors ${
          isDarkMode
            ? "hover:bg-gray-700 text-gray-200"
            : "hover:bg-gray-100 text-gray-800"
        }`}
      >
        <span className="flex items-center gap-3">
          <Bell size={18} />
          <span>Notifications</span>
        </span>
        {unreadCount > 0 && (
          <span className="min-w-[18px] h-[18px] px-1 text-[10px] font-bold bg-red-500 text-white rounded-full flex items-center justify-center">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>
      <button
        onClick={onUsersClick}
        className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
          isDarkMode
            ? "hover:bg-gray-700 text-gray-200"
            : "hover:bg-gray-100 text-gray-800"
        }`}
      >
        <Users size={18} />
        <span>Registered Users</span>
      </button>
      <button
        onClick={onProfileClick}
        className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
          isDarkMode
            ? "hover:bg-gray-700 text-gray-200"
            : "hover:bg-gray-100 text-gray-800"
        }`}
      >
        <CircleUser size={18} />
        <span>My Profile</span>
      </button>
      <button
        onClick={onSettingsClick}
        className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
          isDarkMode
            ? "hover:bg-gray-700 text-gray-200"
            : "hover:bg-gray-100 text-gray-800"
        }`}
      >
        <Settings size={18} />
        <span>Settings</span>
      </button>
      {showCalendarOption && (
        <button
          onClick={onRightPanelClick}
          className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
            isDarkMode
              ? "hover:bg-gray-700 text-gray-200"
              : "hover:bg-gray-100 text-gray-800"
          }`}
        >
          <Calendar size={18} />
          <span>Calendar</span>
        </button>
      )}
      <button
        onClick={onHelpClick}
        className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
          isDarkMode
            ? "hover:bg-gray-700 text-gray-200"
            : "hover:bg-gray-100 text-gray-800"
        }`}
      >
        <HelpCircle size={18} />
        <span>Help</span>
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
        <span>Sign Out</span>
      </button>
    </div>
  </motion.div>
);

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

const AdminTopbar = forwardRef<HTMLDivElement, AdminTopbarProps>(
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
      onNotificationClick,
      onHelp,
      onNotifications,
      onSettings,
      title,
      setIsRightPanelOpen = () => {},
      isSidebarOpen = false,
      onSidebarToggle = () => {},
      onUserSuspended,
      showCalendarOption = false,
    },
    ref,
  ) => {
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [usersOpen, setUsersOpen] = useState(false);

    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);
    const usersRef = useRef<HTMLDivElement>(null);

    const [userInfo, setUserInfo] = useState({
      name: "Admin User",
      role: "Administrator",
    });

    type RegisteredUser = {
      id: number;
      email: string;
      full_name: string;
      first_name: string;
      role: string;
      company_name: string;
      club_name: string;
      is_approved: boolean;
      created_at: string;
    };

    const [registeredUsers, setRegisteredUsers] = useState<RegisteredUser[]>([]);
    const [usersLoading, setUsersLoading] = useState(false);
    const [suspending, setSuspending] = useState<number | null>(null);

    const fetchRegisteredUsers = async () => {
      setUsersLoading(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const res = await fetch("/api/admin/registered-users", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          const data = await res.json();
          setRegisteredUsers(data.users || []);
        }
      } catch (err) {
        console.error("Failed to fetch registered users:", err);
      } finally {
        setUsersLoading(false);
      }
    };

    const handleSuspendUser = async (userId: number) => {
      if (!window.confirm("Are you sure you want to suspend this account? This action cannot be undone and the user will be notified via email.")) return;
      setSuspending(userId);
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`/api/admin/registered-users/${userId}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        if (res.ok) {
          setRegisteredUsers((prev) => prev.filter((u) => u.id !== userId));
          onUserSuspended?.();
        } else {
          const data = await res.json();
          alert(data.error || "Failed to suspend user");
        }
      } catch (err) {
        alert("Failed to suspend user");
      } finally {
        setSuspending(null);
      }
    };

    useEffect(() => {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      setUserInfo({
        name: user.full_name || "Admin User",
        role: user.role || "Administrator",
      });
    }, []);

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
        if (usersRef.current && !usersRef.current.contains(target))
          setUsersOpen(false);
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleLogout = () => {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/login");
    };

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
        {/* LEFT: Hamburger + Search / Logo */}
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-md lg:max-w-lg">
          <button
            onClick={onSidebarToggle}
            className={`md:hidden p-2 rounded-lg transition-all duration-200 active:scale-95 ${
              isDarkMode
                ? "text-gray-200 hover:bg-gray-700"
                : "text-[#04445F] hover:bg-[#E2E8F0]"
            }`}
            aria-label={isSidebarOpen ? "Close menu" : "Open menu"}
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
            <div
              className={`flex items-center rounded-full px-3 md:px-4 py-2 border shadow-sm flex-1 transition-all duration-200 focus-within:!border-blue-500 focus-within:!ring-2 focus-within:!ring-blue-400 ${
                isDarkMode
                  ? "bg-gray-800 border-gray-700"
                  : "bg-white border-slate-200"
              }`}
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
                style={isDarkMode ? { WebkitTextFillColor: '#ffffff', color: '#ffffff' } : {}}
                className={`ml-2 md:ml-3 w-full h-7 md:h-8 bg-transparent border-none outline-none text-sm placeholder-gray-400 ${
                  isDarkMode
                    ? "text-white placeholder-gray-400"
                    : "text-[#04445F]"
                }`}
              />
            </div>
          </div>

        </div>

        {/* RIGHT: Actions */}
        <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
          {/* Desktop Create */}
          {showCreateButton && (
            <div className="hidden md:flex flex-shrink-0 mr-4">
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
          {/* Mobile Search */}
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
                    className={`flex items-center rounded-full px-4 py-2 border transition-all duration-200 focus-within:!border-blue-500 focus-within:!ring-2 focus-within:!ring-blue-400 ${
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
                      onChange={(e) => {
                        setSearchText(e.target.value);
                        onSearch?.(e.target.value);
                      }}
                      autoFocus
                      className={`ml-3 w-full h-8 bg-transparent border-none outline-none text-sm placeholder-gray-400 ${
                        isDarkMode
                          ? "text-gray-200 placeholder-gray-500"
                          : "text-[#04445F]"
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

          <IconButton icon={isDarkMode ? Sun : Moon} onClick={toggleTheme} />

          {/* Desktop Actions */}
          <div className="hidden md:flex items-center gap-2">
            <div ref={notifRef} className="relative">
              <IconButton
                icon={Bell}
                onClick={() => setNotifOpen(!notifOpen)}
                badgeCount={unreadCount > 0 ? unreadCount : undefined}
              />
              <AnimatePresence>
                {notifOpen && (
                  <AdminNotificationDropdown
                    requests={notifications}
                    onClose={() => setNotifOpen(false)}
                    onItemClick={onNotificationClick}
                  />
                )}
              </AnimatePresence>
            </div>

            {/* Registered Users */}
            <div ref={usersRef} className="relative">
              <IconButton
                icon={Users}
                onClick={() => {
                  if (!usersOpen) fetchRegisteredUsers();
                  setUsersOpen(!usersOpen);
                }}
              />
              <AnimatePresence>
                {usersOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`absolute right-0 mt-2 w-96 max-h-[70vh] rounded-xl shadow-2xl border z-50 overflow-hidden flex flex-col ${
                      isDarkMode
                        ? "bg-gray-800 border-gray-700"
                        : "bg-white border-gray-200"
                    }`}
                  >
                    <div
                      className={`px-4 py-3 border-b font-semibold text-sm ${
                        isDarkMode
                          ? "border-gray-700 text-white"
                          : "border-gray-100 text-gray-900"
                      }`}
                    >
                      Registered Users
                    </div>
                    <div className="overflow-y-auto flex-1">
                      {usersLoading ? (
                        <div className={`p-4 text-center text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Loading...</div>
                      ) : registeredUsers.length === 0 ? (
                        <div className={`p-4 text-center text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>No registered sponsors or community admins</div>
                      ) : (
                        registeredUsers.map((u) => (
                          <div
                            key={u.id}
                            className={`flex items-center gap-3 px-4 py-3 border-b last:border-b-0 transition-colors ${
                              isDarkMode
                                ? "border-gray-700 hover:bg-gray-750"
                                : "border-gray-50 hover:bg-gray-50"
                            }`}
                          >
                            <div
                              className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                                u.role === "sponsor"
                                  ? "bg-blue-100 text-blue-600"
                                  : "bg-purple-100 text-purple-600"
                              }`}
                            >
                              {u.role === "sponsor" ? (
                                <Building2 size={16} />
                              ) : (
                                <Shield size={16} />
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className={`text-sm font-medium truncate ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                                {u.first_name || u.full_name || "Unknown"}
                              </div>
                              <div className={`text-xs truncate ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                                {u.email}
                              </div>
                              <div className="flex items-center gap-2 mt-0.5">
                                <span
                                  className={`text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded ${
                                    u.role === "sponsor"
                                      ? "bg-blue-100 text-blue-700"
                                      : "bg-purple-100 text-purple-700"
                                  }`}
                                >
                                  {u.role === "sponsor" ? "Sponsor" : "Community Admin"}
                                </span>
                                {u.company_name && (
                                  <span className={`text-[10px] truncate ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
                                    {u.company_name}
                                  </span>
                                )}
                                {u.club_name && (
                                  <span className={`text-[10px] truncate ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
                                    {u.club_name}
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={() => handleSuspendUser(u.id)}
                              disabled={suspending === u.id}
                              className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                                suspending === u.id
                                  ? "opacity-50 cursor-not-allowed"
                                  : isDarkMode
                                    ? "text-red-400 hover:bg-red-500/20"
                                    : "text-red-500 hover:bg-red-50"
                              }`}
                              title="Suspend account"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <IconButton icon={HelpCircle} onClick={onHelp} />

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
                  className={`text-xs font-bold leading-none ${isDarkMode ? "text-white" : "text-gray-800"}`}
                >
                  {userInfo.name}
                </p>
                <span className="text-[10px] text-gray-500 font-medium">
                  {userInfo.role}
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
                <CircleUser size={24} className="lg:w-7 lg:h-7" />
              </button>
              <AnimatePresence>
                {profileOpen && (
                  <ProfileDropdown
                    isDarkMode={isDarkMode}
                    onLogout={handleLogout}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Mobile Menu */}
          <div className="md:hidden relative" ref={mobileMenuRef}>
            <IconButton
              icon={MoreVertical}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              badgeCount={unreadCount > 0 ? unreadCount : undefined}
            />

            <AnimatePresence>
              {notifOpen && (
                <AdminNotificationDropdown
                  requests={notifications}
                  onClose={() => setNotifOpen(false)}
                  onItemClick={onNotificationClick}
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {usersOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className={`absolute right-0 mt-2 w-[92vw] max-w-sm max-h-[70vh] rounded-xl shadow-2xl border z-50 overflow-hidden flex flex-col ${
                    isDarkMode
                      ? "bg-gray-800 border-gray-700"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <div
                    className={`px-4 py-3 border-b font-semibold text-sm ${
                      isDarkMode
                        ? "border-gray-700 text-white"
                        : "border-gray-100 text-gray-900"
                    }`}
                  >
                    Registered Users
                  </div>
                  <div className="overflow-y-auto flex-1">
                    {usersLoading ? (
                      <div className={`p-4 text-center text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Loading...</div>
                    ) : registeredUsers.length === 0 ? (
                      <div className={`p-4 text-center text-sm ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>No registered sponsors or community admins</div>
                    ) : (
                      registeredUsers.map((u) => (
                        <div
                          key={u.id}
                          className={`flex items-center gap-3 px-4 py-3 border-b last:border-b-0 transition-colors ${
                            isDarkMode
                              ? "border-gray-700 hover:bg-gray-750"
                              : "border-gray-50 hover:bg-gray-50"
                          }`}
                        >
                          <div
                            className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                              u.role === "sponsor"
                                ? "bg-blue-100 text-blue-600"
                                : "bg-purple-100 text-purple-600"
                            }`}
                          >
                            {u.role === "sponsor" ? (
                              <Building2 size={16} />
                            ) : (
                              <Shield size={16} />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className={`text-sm font-medium truncate ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                              {u.first_name || u.full_name || "Unknown"}
                            </div>
                            <div className={`text-xs truncate ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                              {u.email}
                            </div>
                          </div>
                          <button
                            onClick={() => handleSuspendUser(u.id)}
                            disabled={suspending === u.id}
                            className={`p-1.5 rounded-lg transition-colors flex-shrink-0 ${
                              suspending === u.id
                                ? "opacity-50 cursor-not-allowed"
                                : isDarkMode
                                  ? "text-red-400 hover:bg-red-500/20"
                                  : "text-red-500 hover:bg-red-50"
                            }`}
                            title="Suspend account"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {profileOpen && (
                <ProfileDropdown
                  isDarkMode={isDarkMode}
                  onLogout={handleLogout}
                />
              )}
            </AnimatePresence>

            <AnimatePresence>
              {mobileMenuOpen && (
                <MobileMenu
                  isDarkMode={isDarkMode}
                  showCreateButton={showCreateButton}
                  showCalendarOption={showCalendarOption}
                  unreadCount={unreadCount}
                  onCreateClick={() => {
                    (onCreate || onCreateClick)?.();
                    setMobileMenuOpen(false);
                  }}
                  onNotificationsClick={() => {
                    setUsersOpen(false);
                    setProfileOpen(false);
                    setNotifOpen((prev) => !prev);
                    setMobileMenuOpen(false);
                    onNotifications?.();
                  }}
                  onUsersClick={() => {
                    if (!usersOpen) {
                      fetchRegisteredUsers();
                    }
                    setNotifOpen(false);
                    setProfileOpen(false);
                    setUsersOpen((prev) => !prev);
                    setMobileMenuOpen(false);
                  }}
                  onProfileClick={() => {
                    setNotifOpen(false);
                    setUsersOpen(false);
                    setProfileOpen((prev) => !prev);
                    setMobileMenuOpen(false);
                  }}
                  onSettingsClick={() => {
                    setMobileMenuOpen(false);
                    onSettings?.();
                  }}
                  onRightPanelClick={() => {
                    setIsRightPanelOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  onHelpClick={() => {
                    onHelp?.();
                    setMobileMenuOpen(false);
                  }}
                  onLogout={handleLogout}
                />
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  },
);

AdminTopbar.displayName = "AdminTopbar";

export default AdminTopbar;
