import React, { useEffect, useRef } from "react";
import NotificationItem from "./NotificationItem";
import { useTheme } from "../../../App";
import type { JoinRequest, AppNotification } from "../../../types/notification";

interface Props {
  requests: JoinRequest[];
  sysNotifications?: AppNotification[];
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
  onMarkRead?: (id: number) => void;
  onClose: () => void;
}

const NotificationDropdown: React.FC<Props> = ({
  requests = [],
  sysNotifications = [],
  onAccept,
  onReject,
  onMarkRead,
  onClose,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { isDarkMode } = useTheme();

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [onClose]);

  // Force them to be arrays even if the API sends an object
  const safeRequests = Array.isArray(requests) ? requests : [];
  const safeSysNotifications = Array.isArray(sysNotifications)
    ? sysNotifications
    : [];

  const hasAnything =
    safeRequests.length > 0 || safeSysNotifications.length > 0;

  return (
    <div
      ref={ref}
      className={`absolute right-0 mt-2 w-80 rounded-lg shadow-lg border z-50
        ${isDarkMode ? "bg-gray-900 border-gray-700 text-white" : "bg-white border-gray-200"}`}
    >
      <div className="p-3 font-semibold border-b dark:border-gray-700">
        Notifications
      </div>

      {!hasAnything ? (
        <div className="p-4 text-sm text-center text-gray-500">
          No new notifications
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto">
          {/* Actionable Join Requests */}
          {safeRequests.map((req) => (
            <NotificationItem
              key={`jr-${req.id}`}
              type="join_request"
              request={req}
              onAccept={onAccept}
              onReject={onReject}
            />
          ))}
          {/* System Notifications (Like Meetings!) */}
          {safeSysNotifications.map((n) => (
            <NotificationItem
              key={`sys-${n.id}`}
              type={n.type}
              notification={n}
              onMarkRead={onMarkRead}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;