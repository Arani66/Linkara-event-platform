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
import type { JoinRequest } from "../../types/notification";
import { joinRequestAPI } from "../../api/joinRequest.api"; 
import { useNavigate, useLocation } from "react-router-dom"; // ✅ Added useLocation
import CreatePost from "../../pages/CreatePost";
import CreateEvent from "../../pages/CreateEvent";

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

const NotificationIcon = ({ type }: { type: string }) => {
  const icons = {
    JOIN_REQUEST: (
      <CircleUser size={16} className="text-blue-500 flex-shrink-0" />
    ),
    PROPOSAL: (
      <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />
    ),
    SYSTEM: <Clock size={16} className="text-amber-500 flex-shrink-0" />,
  };
  return icons[type as keyof typeof icons] || icons.SYSTEM;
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
  notifications: JoinRequest[];
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
  isDarkMode: boolean;
  unreadCount: number;
}> = ({ notifications, onAccept, onReject, isDarkMode, unreadCount }) => (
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
        Join Requests
      </span>
    </div>
    <div className="max-h-80 overflow-y-auto">
      {notifications.length === 0 ? (
        <div className="p-8 text-center text-sm text-gray-500">
          No join requests
        </div>
      ) : (
        notifications.map((n) => (
          <div
            key={n.id}
            className={`p-4 border-b last:border-0 ${
              isDarkMode ? "border-gray-700" : "border-gray-200"
            }`}
          >
            <div className="flex gap-3">
              <div className="mt-1">
                <NotificationIcon type="JOIN_REQUEST" />
              </div>
              <div className="flex-1 min-w-0">
                <p
                  className={`text-xs font-bold leading-snug break-words ${
                    isDarkMode ? "text-gray-200" : "text-gray-800"
                  }`}
                >
                  {n.name} wants to join
                </p>
                <span className="text-[10px] text-gray-500 mt-1 block">
                  {n.email}
                </span>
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
  onCreateClick?: () => void;
  showCreateButton?: boolean;
  onLogout: () => void;
  currentPage: string; // ✅ Added to determine navigation
}> = ({
  isDarkMode,
  unreadCount,
  onNotificationClick,
  onRightPanelClick,
  onCreateClick,
  showCreateButton,
  onLogout,
  currentPage,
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
              // ✅ Routing logic for mobile
              if (currentPage.includes('proposal')) {
                navigate("/communityadmin/proposal/create-proposal");
              } else {
                // If on home, this button opens the desktop dropdown logic
                onCreateClick?.();
              }
            }}
            className={`w-full px-4 py-2.5 text-left text-sm flex items-center gap-3 transition-colors ${
              isDarkMode
                ? "hover:bg-gray-700 text-gray-200"
                : "hover:bg-gray-100 text-gray-800"
            }`}
          >
            <Plus size={18} />
            <span>{currentPage.includes('proposal') ? 'Create Proposal' : 'Create'}</span>
          </button>
        )}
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
            <span className="text-sm">Join Requests</span>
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
};

interface TopBarProps {
  searchText?: string;
  setSearchText?: (text: string) => void;
  showCreateButton?: boolean;
  onCreateClick?: () => void;
  notifications?: JoinRequest[];
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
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
      setIsRightPanelOpen = () => {},
      isSidebarOpen = false,
      onSidebarToggle = () => {},
    }: TopBarProps,
    ref: React.ForwardedRef<HTMLDivElement>,
  ) => {
    const { isDarkMode, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const location = useLocation(); // ✅ Added to get current URL path
    const [notifOpen, setNotifOpen] = useState(false);
    const [profileOpen, setProfileOpen] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [showDropdown, setShowDropdown] = useState(false);
    const [activeForm, setActiveForm] = useState<"Post" | "Event" | null>(null);

    // Local state for join requests
    const [joinRequests, setJoinRequests] = useState<JoinRequest[]>(notifications);

    const notifRef = useRef<HTMLDivElement>(null);
    const profileRef = useRef<HTMLDivElement>(null);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const searchRef = useRef<HTMLDivElement>(null);

    // Fetch join requests on mount
    useEffect(() => {
      const fetchJoinRequests = async () => {
        try {
          const data = await joinRequestAPI.getAll();
          setJoinRequests(data);
        } catch (err: any) {
          console.error('Failed to fetch join requests:', err);
        }
      };
      fetchJoinRequests();
    }, []);

    // Update local state when props change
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

    // Accept handler with API call
    const handleAcceptRequest = async (id: number) => {
      try {
        await joinRequestAPI.accept(id);
        setJoinRequests((prev) => prev.filter((req) => req.id !== id));
        onAccept?.(id);
      } catch (err: any) {
        console.error('Failed to accept request:', err);
        alert(err.error || 'Failed to accept request');
      }
    };

    // Reject handler with API call
    const handleRejectRequest = async (id: number) => {
      try {
        await joinRequestAPI.reject(id);
        setJoinRequests((prev) => prev.filter((req) => req.id !== id));
        onReject?.(id);
      } catch (err: any) {
        console.error('Failed to reject request:', err);
        alert(err.error || 'Failed to reject request');
      }
    };

    // Logout handler
    const handleLogout = () => {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    };

    // Get user info from localStorage
    const [userInfo, setUserInfo] = useState({ name: 'Community Admin', community: 'IEEE Branch' });
    
    useEffect(() => {
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      setUserInfo({
        name: user.full_name || user.first_name || 'Community Admin',
        community: user.club_name || user.community_name || 'IEEE Branch',
      });
    }, []);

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

    const unreadCount = joinRequests.length;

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
        <div className="flex items-center gap-2 sm:gap-3 flex-1 min-w-0 max-w-xs lg:max-w-sm">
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

          {/* Desktop Create Button */}
          {showCreateButton && (
            <div className="relative">
              <button
                onClick={() => {
                  // ✅ Routing logic: If on proposal page, clicking create should navigate
                  if (location.pathname.includes('proposal')) {
                    navigate("/communityadmin/proposal/create-proposal");
                  } else {
                    // Default behavior for home dropdown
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
                <span className="text-sm font-medium">Create</span>
              </button>
              {showDropdown && (
                <ul className="absolute top-full left-0 mt-1 bg-white border rounded shadow-md z-50">
                  <li
                    onClick={() => {
                      setActiveForm("Post");
                      setShowDropdown(false);
                    }}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    Post
                  </li>
                  <li
                    onClick={() => {
                      setActiveForm("Event");
                      setShowDropdown(false);
                    }}
                    className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
                  >
                    Event
                  </li>
                </ul>
              )}
            </div>
          )}
          {/* Conditional forms */}
          {activeForm === "Post" && (
            <CreatePost isOpen={true} onClose={() => setActiveForm(null)} />
          )}
          {activeForm === "Event" && (
            <CreateEvent isOpen={true} onClose={() => setActiveForm(null)} />
          )}
          

          <IconButton icon={isDarkMode ? Sun : Moon} onClick={toggleTheme} />

          {/* Calendar Toggle */}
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
                    notifications={joinRequests}
                    onAccept={handleAcceptRequest}
                    onReject={handleRejectRequest}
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
                  currentPage={location.pathname} // ✅ Passed current path to mobile menu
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
                      <span className="text-sm font-bold">Join Requests</span>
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
                      {joinRequests.length === 0 ? (
                        <div className="p-8 text-center text-sm text-gray-500">
                          No join requests
                        </div>
                      ) : (
                        joinRequests.map((n) => (
                          <div
                            key={n.id}
                            className={`p-4 border-b last:border-0 ${
                              isDarkMode ? "border-gray-700" : "border-gray-200"
                            }`}
                          >
                            <div className="flex gap-3">
                              <div className="mt-1">
                                <NotificationIcon type="JOIN_REQUEST" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p
                                  className={`text-sm font-bold leading-snug break-words ${
                                    isDarkMode
                                      ? "text-gray-200"
                                      : "text-gray-800"
                                  }`}
                                >
                                  {n.name} wants to join
                                </p>
                                <span className="text-xs text-gray-500 mt-1 block">
                                  {n.email}
                                </span>
                                <div className="flex gap-2 mt-3">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleNotificationAction(n.id, "accept");
                                    }}
                                    className="flex-1 px-3 py-2 bg-green-600 text-white text-xs font-bold rounded-lg active:bg-green-700"
                                  >
                                    Accept
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleNotificationAction(n.id, "reject");
                                    }}
                                    className="flex-1 px-3 py-2 bg-red-600 text-white text-xs font-bold rounded-lg active:bg-red-700"
                                  >
                                    Reject
                                  </button>
                                </div>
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

CommunityTopBar.displayName = "CommunityTopBar";

export default CommunityTopBar;