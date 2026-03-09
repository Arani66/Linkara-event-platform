import React from "react";
import { Calendar, CircleUser } from "lucide-react";
import { useTheme } from "../../../App";
import type { JoinRequest, AppNotification } from "../../../types/notification";

interface Props {
  type: string;
  request?: JoinRequest;
  notification?: AppNotification;
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
  onMarkRead?: (id: number) => void;
}

const NotificationItem: React.FC<Props> = ({
  type,
  request,
  notification,
  onAccept,
  onReject,
  onMarkRead,
}) => {
  const { isDarkMode } = useTheme();

  const border = `border-b last:border-none ${isDarkMode ? "border-gray-700" : "border-gray-200"}`;

  // ── Join request item ──────────────────────────────────────
  if (type === "join_request" && request) {
    return (
      <div className={`p-3 flex justify-between items-center ${border}`}>
        <div className="flex items-center gap-2 min-w-0">
          <CircleUser size={16} className={`flex-shrink-0 ${isDarkMode ? "text-blue-400" : "text-[#04445F]"}`} />
          <div className="min-w-0">
            <p className="font-medium text-sm truncate">{request.name}</p>
            <p className="text-xs text-gray-500 truncate">{request.email}</p>
          </div>
        </div>
        <div className="flex gap-2 ml-2 flex-shrink-0 font-bold">
          <button
            onClick={() => onAccept?.(request.id)}
            className="px-2 py-1 text-xs rounded bg-green-600 text-white hover:bg-green-700"
          >
            Accept
          </button>
          <button
            onClick={() => onReject?.(request.id)}
            className="px-2 py-1 text-xs rounded bg-red-500 text-white hover:bg-red-600"
          >
            Reject
          </button>
        </div>
      </div>
    );
  }

  // ── General notification item (meeting, proposal, system) ──
  if (notification) {
    const formattedTime = new Date(notification.created_at).toLocaleString([], {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

    const isMeeting = notification.type === "meeting";

    return (
      <div
        className={`p-3 flex items-start gap-2 cursor-pointer ${border} ${
          !notification.is_read
            ? isDarkMode
              ? "bg-gray-800/60"
              : "bg-blue-50/60"
            : ""
        }`}
        onClick={() => !notification.is_read && onMarkRead?.(notification.id)}
      >
        <div className="flex-shrink-0 mt-0.5">
          {isMeeting ? (
            <Calendar size={16} className="text-blue-500" />
          ) : (
            <CircleUser size={16} className="text-amber-500" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className={`text-xs leading-snug ${isDarkMode ? "text-gray-200" : "text-gray-800"}`}>
            {notification.message}
          </p>
          <span className="text-[10px] text-gray-400 mt-1 block">{formattedTime}</span>
        </div>
        {!notification.is_read && (
          <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />
        )}
      </div>
    );
  }

  return null;
};

export default NotificationItem;
