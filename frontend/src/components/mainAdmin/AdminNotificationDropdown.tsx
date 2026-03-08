import React, { useEffect, useRef } from "react";
import AdminNotificationItem from "./AdminNotificationItem";
import type { AdminApprovalNotification } from "./AdminNotificationItem";
import { useTheme } from "../../App";

interface Props {
  requests: AdminApprovalNotification[];
  onClose: () => void;
  onItemClick?: (id: number) => void;
}

const AdminNotificationDropdown: React.FC<Props> = ({
  requests,
  onClose,
  onItemClick,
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

  return (
    <div
      ref={ref}
      className={`absolute right-0 mt-2 w-80 rounded-lg shadow-lg border z-50
        ${isDarkMode ? "bg-gray-900 border-gray-700 text-white" : "bg-white border-gray-200"}`}
    >
      <div className={`p-3 font-semibold border-b ${isDarkMode ? 'border-gray-700 text-white' : 'border-gray-200 text-gray-900'}`}>
        Approval Requests
      </div>

      {requests.length === 0 ? (
        <div className="p-4 text-sm text-center text-gray-500">
          No pending approvals
        </div>
      ) : (
        <div className="max-h-72 overflow-y-auto">
          {requests.map((req) => (
            <AdminNotificationItem
              key={req.id}
              request={req}
              onClick={(id) => {
                onItemClick?.(id);
                onClose();
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminNotificationDropdown;
