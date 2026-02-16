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
  FileText,
  Clock,
  CheckCircle2,
  LogOut,
  Menu,
  X,
  Calendar,
} from "lucide-react";
import { useTheme } from "../../App";
import { motion, AnimatePresence } from "framer-motion";
import { notificationAPI } from "../../api/notification.api"; // ✅ ADDED
import { useNavigate, useLocation } from "react-router-dom"; // ✅ MAINTAINED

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

interface Notification {
  id: number;
  type: "PROPOSAL" | "MEETING" | "SYSTEM";
  message: string;
  time: string;
  read: boolean;
}

interface SponsorTopBarProps {
  searchText?: string;
  setSearchText?: (text: string) => void;
  setIsRightPanelOpen?: (open: boolean) => void;
  isSidebarOpen?: boolean;
  onSidebarToggle?: () => void;
}

const NotificationIcon = ({ type }: { type: string }) => {
  const icons = {
    PROPOSAL: <FileText size={16} className="text-blue-500 flex-shrink-0" />,
    MEETING: <Clock size={16} className="text-amber-500 flex-shrink-0" />,
    SYSTEM: <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />,
  };
  return icons[type as keyof typeof icons] || icons.SYSTEM;
};

const SearchBar: React.FC<{
  searchText: string;
  setSearchText: (text: string) => void;
  isDarkMode: boolean;
}> = ({ searchText, setSearchText, isDarkMode }) => (
  <div
    className={`flex items-center rounded-full px-3 md:px-4 py-2 border shadow-sm flex-1 transition-all duration-200 focus-within:!border-blue-500 focus-within:!ring-2 focus-within:!ring-blue-400 ${
      isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-slate-200"
    }`}
  >
    <Search
      className={`w-4 h-4 md:w-5 md:h-5 flex-shrink-0 ${isDarkMode ? "text-gray-300" : "text-[#04445F]"}`}
    />
    <input
      type="text"
      placeholder="Search proposals..."
      value={searchText}
      onChange={(e) => setSearchText(e.target.value)}
      className={`ml-2 md:ml-3 w-full h-7 md:h-8 bg-transparent border-none outline-none text-sm placeholder-gray-400 ${
        isDarkMode ? "text-gray-200 placeholder-gray-500" : "text-[#04445F]"
      }`}
    />
  </div>
);

const NotificationPanel: React.FC<{
  notifications: Notification[];
  setNotifications: React.Dispatch<React.SetStateAction<Notification[]>>;
  onNotificationClick: (id: number, type: string) => void;
  onMarkAllRead: () => void; // ✅ ADDED
  isDarkMode: boolean;
  unreadCount: number;
}> = ({
  notifications,
  setNotifications,
  onNotificationClick,
  onMarkAllRead, // ✅ ADDED
  isDarkMode,
  unreadCount,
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
          ? "border-gray-700/50 bg-gray-900/50"
          : "border-gray-200 bg-gray-50/50"
      }`}
    >
      <span className="text-xs font-bold uppercase tracking-wider">
        Notifications
      </span>
      {unreadCount > 0 && (
        <button
          onClick={onMarkAllRead}
          className="text-[10px] text-blue-500 font-bold hover:underline"
        >
          Mark all read
        </button>
      )}
    </div>
    <div className="max-h-80 overflow-y-auto">
      {notifications.length === 0 ? (
        <div className="p-8 text-center text-sm text-gray-500">
          No notifications
        </div>
      ) : (
        notifications.map((n) => (
          <div
            key={n.id}
            onClick={() => onNotificationClick(n.id, n.type)}
            className={`p-4 border-b last:border-0 cursor-pointer transition-colors ${
              !n.read
                ? isDarkMode
                  ? "bg-white/5"
                  : "bg-blue-50/30"
                : "hover:bg-gray-100 dark:hover:bg-gray-700"
            }`}
          >
            <div className="flex gap-3">
              <div className="mt-1">
                <NotificationIcon type={n.type} />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs leading-snug break-words ${isDarkMode ? "text-gray-200" : "text-gray-800"} ${!n.read ? "font-bold" : ""}`}
                >
                  {n.message}
                </p>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  {n.time}
                </span>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  </motion.div>
);

const ProfileDropdown: React.FC<{ isDarkMode: boolean; onLogout: () => void }> = ({ isDarkMode, onLogout }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    className={`absolute right-0 mt-40 w-48 rounded-lg shadow-xl border z-50 overflow-hidden ${
      isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
    }`}
  >
    <div className="py-2">
      {[
        { icon: CircleUser, label: "My Profile" },
        { icon: Settings, label: "Settings" },
      ].map(({ icon: Icon, label }) => (
        <button
          key={label}
          className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 transition-colors ${
            isDarkMode
              ? "hover:bg-gray-700 text-gray-200"
              : "hover:bg-gray-100 text-gray-800"
          }`}
        >
          <Icon size={16} /> {label}
        </button>
      ))}
      <div
        className={`h-px my-1 ${isDarkMode ? "bg-gray-700" : "bg-gray-200"}`}
      />
      <button
        onClick={onLogout}
        className={`w-full px-4 py-2 text-left text-sm flex items-center gap-2 text-red-500 transition-colors ${
          isDarkMode ? "hover:bg-red-500/10" : "hover:bg-red-50"
        }`}
      >
        <LogOut size={16} /> Sign Out
      </button>
    </div>
  </motion.div>
);

const MobileMenu: React.FC<{
  isDarkMode: boolean;
  unreadCount: number;
  onNotificationClick: () => void;
  onRightPanelClick: () => void;
  onLogout: () => void;
}> = ({ isDarkMode, unreadCount, onNotificationClick, onRightPanelClick, onLogout }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    className={`absolute right-0 mt-2 w-56 rounded-lg shadow-xl border z-50 overflow-hidden ${
      isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
    }`}
  >
    <div className="py-2">
      <button
        onClick={onNotificationClick}
        className={`w-full px-4 py-2.5 flex items-center justify-between transition-colors ${
          isDarkMode
            ? "hover:bg-gray-700 text-gray-200"
            : "hover:bg-gray-100 text-gray-800"
        }`}
      >
        <div className="flex items-center gap-3">
          <Bell size={18} />
          <span className="text-sm">Notifications</span>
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
            : "hover:bg-gray-100 text-gray-800"
        }`}
      >
        <Calendar size={18} />
        <span>Calendar</span>
      </button>
      {[
        { icon: CircleUser, label: "My Profile" },
        { icon: HelpCircle, label: "Help" },
        { icon: Settings, label: "Settings" },
      ].map(({ icon: Icon, label }) => (
        <button
          key={label}
          className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
            isDarkMode
              ? "hover:bg-gray-700 text-gray-200"
              : "hover:bg-gray-100 text-gray-800"
          }`}
        >
          <Icon size={18} />
          <span>{label}</span>
        </button>
      ))}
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

const SponsorTopBar = forwardRef<HTMLDivElement, SponsorTopBarProps>(
  (
    {
      searchText = "",
      setSearchText = () => {},
      setIsRightPanelOpen = () => {},
      isSidebarOpen = false,
      onSidebarToggle = () => {},
    },
    ref,
  ) => {
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation(); // ✅ ADDED: For tracking current route
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);

    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);

    const [notifications, setNotifications] = useState<Notification[]>([]);

    // ✅ ADDED: Fetch notifications on mount
    useEffect(() => {
      const fetchNotifications = async () => {
        try {
          const data = await notificationAPI.getAll();
          
          // Transform API response to component format
          const transformedNotifications = data.map((n: any) => ({
            id: n.id,
            type: n.type as "PROPOSAL" | "MEETING" | "SYSTEM",
            message: n.message,
            time: formatTime(n.created_at),
            read: n.is_read,
          }));

          setNotifications(transformedNotifications);
        } catch (err: any) {
          console.error('Failed to fetch notifications:', err);
        }
      };

      fetchNotifications();
    }, []);

    // ✅ ADDED: Format timestamp
    const formatTime = (timestamp: string) => {
      const now = new Date();
      const time = new Date(timestamp);
      const diffMs = now.getTime() - time.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMs / 3600000);
      const diffDays = Math.floor(diffMs / 86400000);

      if (diffMins < 1) return 'Just now';
      if (diffMins < 60) return `${diffMins}m ago`;
      if (diffHours < 24) return `${diffHours}h ago`;
      if (diffDays < 7) return `${diffDays}d ago`;
      return time.toLocaleDateString();
    };

    // ✅ ADDED: Get user info from localStorage
    const [userInfo, setUserInfo] = useState({ name: 'Sponsor User', tier: 'Enterprise Tier' });
    
    useEffect(() => {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      setUserInfo({
        name: user.full_name || user.company_name || 'Sponsor User',
        tier: user.tier || 'Enterprise Tier',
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
      };
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // ✅ UPDATED: Mark as read with API call
    const handleNotificationClick = async (id: number, type: string) => {
      try {
        await notificationAPI.markAsRead(id);
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n)),
        );
        
        if (type === "PROPOSAL") {
          // Check if already on the proposals page
          if (!location.pathname.includes('/sponsor/proposals')) {
            navigate('/sponsor/proposals');
          }
          
          setTimeout(() => {
            document
              .getElementById(`proposal-card-${id}`)
              ?.scrollIntoView({ behavior: "smooth", block: "center" });
            setNotifOpen(false);
          }, 100);
        }
      } catch (err: any) {
        console.error('Failed to mark notification as read:', err);
      }
    };

    // ✅ ADDED: Mark all as read with API call
    const handleMarkAllRead = async () => {
      try {
        await notificationAPI.markAllAsRead();
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      } catch (err: any) {
        console.error('Failed to mark all as read:', err);
        alert(err.error || 'Failed to mark all as read');
      }
    };

    // ✅ ADDED: Logout handler
    const handleLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    };

    const unreadCount = notifications.filter((n) => !n.read).length;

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
            <SearchBar
              searchText={searchText}
              setSearchText={setSearchText}
              isDarkMode={isDarkMode}
            />
          </div>
        </div>

        {/* RIGHT: Actions */}
        <div className="flex items-center gap-1 sm:gap-2 md:gap-3">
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
                      placeholder="Search proposals..."
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      autoFocus
                      className={`ml-3 w-full h-8 bg-transparent border-none outline-none text-sm placeholder-gray-400 ${
                        isDarkMode ? "text-gray-200 placeholder-gray-500" : "text-[#04445F]"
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

          {/* Calendar Toggle - Shows on md to xl screens where right panel might be hidden */}
          <div className="hidden md:block xl:hidden">
            <IconButton
              icon={Calendar}
              onClick={() => setIsRightPanelOpen(true)}
            />
          </div>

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
                  <NotificationPanel
                    notifications={notifications}
                    setNotifications={setNotifications}
                    onNotificationClick={handleNotificationClick}
                    onMarkAllRead={handleMarkAllRead}
                    isDarkMode={isDarkMode}
                    unreadCount={unreadCount}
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
                  className={`text-xs font-bold leading-none ${isDarkMode ? "text-white" : "text-gray-800"}`}
                >
                  {userInfo.name}
                </p>
                <span className="text-[10px] text-gray-500 font-medium">
                  {userInfo.tier}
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
                {profileOpen && <ProfileDropdown isDarkMode={isDarkMode} onLogout={handleLogout} />}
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
              {mobileMenuOpen && (
                <MobileMenu
                  isDarkMode={isDarkMode}
                  unreadCount={unreadCount}
                  onNotificationClick={() => {
                    setNotifOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  onRightPanelClick={() => {
                    setIsRightPanelOpen(true);
                    setMobileMenuOpen(false);
                  }}
                  onLogout={handleLogout}
                />
              )}
            </AnimatePresence>

            {/* Mobile Notification Overlay */}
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
                      <span className="text-sm font-bold">Notifications</span>
                      <button onClick={() => setNotifOpen(false)}>
                        <X
                          size={20}
                          className={
                            isDarkMode ? "text-gray-400" : "text-gray-600"
                          }
                        />
                      </button>
                    </div>
                    <div className="overflow-y-auto h-full pb-20">
                      {notifications.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-500">
                          No notifications
                        </div>
                      ) : (
                        notifications.map((n) => (
                          <div
                            key={n.id}
                            onClick={() =>
                              handleNotificationClick(n.id, n.type)
                            }
                            className={`p-4 border-b last:border-0 cursor-pointer transition-colors ${
                              !n.read
                                ? isDarkMode
                                  ? "bg-white/5"
                                  : "bg-blue-50/30"
                                : "active:bg-gray-100 dark:active:bg-gray-800"
                            }`}
                          >
                            <div className="flex gap-3">
                              <div className="mt-1">
                                <NotificationIcon type={n.type} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p
                                  className={`text-sm leading-snug break-words ${isDarkMode ? "text-gray-200" : "text-gray-800"} ${!n.read ? "font-bold" : ""}`}
                                >
                                  {n.message}
                                </p>
                                <span className="text-xs text-gray-500 mt-1 block">
                                  {n.time}
                                </span>
                              </div>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    );
  },
);

SponsorTopBar.displayName = "SponsorTopBar";

export default SponsorTopBar;