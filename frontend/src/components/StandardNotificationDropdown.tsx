import React from "react";
import { motion } from "framer-motion";
import { FileText, Clock, CircleUser, CheckCircle2 } from "lucide-react";
import { useTheme } from "../App";

// We define the types here so any TopBar can use them
export interface StandardNotification {
  id: number;
  type: "PROPOSAL" | "MEETING" | "SYSTEM" | "COMMUNITY";
  message: string;
  time: string;
  read: boolean;
}

interface Props {
  notifications: StandardNotification[];
  onNotificationClick: (id: number, type: string) => void;
  onMarkAllRead: () => void;
  unreadCount: number;
}

// Shared Icon Helper
const NotificationIcon = ({ type }: { type: string }) => {
  const icons = {
    PROPOSAL: <FileText size={16} className="text-blue-500 flex-shrink-0" />,
    MEETING: <Clock size={16} className="text-amber-500 flex-shrink-0" />,
    COMMUNITY: <CircleUser size={16} className="text-purple-500 flex-shrink-0" />,
    SYSTEM: <CheckCircle2 size={16} className="text-green-500 flex-shrink-0" />,
  };
  return icons[type as keyof typeof icons] || icons.SYSTEM;
};

const StandardNotificationDropdown: React.FC<Props> = ({
  notifications,
  onNotificationClick,
  onMarkAllRead,
  unreadCount,
}) => {
  const { isDarkMode } = useTheme();

  return (
    <div
      className={`absolute right-0 mt-2 w-80 lg:w-96 rounded-xl shadow-xl border z-50 overflow-hidden ${
        isDarkMode ? "bg-gray-800 border-gray-700" : "bg-white border-gray-200"
      }`}
    >
      <div
        className={`px-4 py-3 border-b flex justify-between items-center ${
          isDarkMode ? "border-gray-700/50 bg-gray-900/50" : "border-gray-200 bg-gray-50/50"
        }`}
      >
        <span className="text-xs font-bold uppercase tracking-wider">Notifications</span>
        {unreadCount > 0 && (
          <button onClick={onMarkAllRead} className="text-[10px] text-blue-500 font-bold hover:underline">
            Mark all read
          </button>
        )}
      </div>
      <div className="max-h-80 overflow-y-auto">
        {notifications.length === 0 ? (
          <div className="p-8 text-center text-sm text-gray-500">No notifications</div>
        ) : (
          notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => onNotificationClick(n.id, n.type)}
              className={`p-4 border-b last:border-0 cursor-pointer transition-colors ${
                !n.read
                  ? isDarkMode ? "bg-white/5" : "bg-blue-50/30"
                  : "hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <div className="flex gap-3">
                <div className="mt-1">
                  <NotificationIcon type={n.type} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`text-sm leading-snug break-words ${isDarkMode ? "text-gray-200" : "text-gray-800"} ${!n.read ? "font-bold" : ""}`}>
                    {n.message}
                  </p>
                  <span className="text-xs text-gray-500 mt-1 block">{n.time}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default StandardNotificationDropdown;