import React, { useEffect, useRef } from "react";
import NotificationItem from "./NotificationItem";
import { useTheme } from "../../../App";

export interface JoinRequest {
  id: number;
  name: string;
  email: string;
}

interface Props {
  requests: JoinRequest[];
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
  onClose: () => void;
}

const NotificationDropdown: React.FC<Props> = ({
  requests,
  onAccept,
  onReject,
  onClose,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { isDarkMode } = useTheme();

  // Close on outside click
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
      <div className="p-3 font-semibold border-b dark:border-gray-700">
        Join Requests
      </div>

      {requests.length === 0 ? (
        <div className="p-4 text-sm text-center text-gray-500">
          No new requests
        </div>
      ) : (
        <div className="max-h-64 overflow-y-auto">
          {requests.map((req) => (
            <NotificationItem
              key={req.id}
              request={req}
              onAccept={onAccept}
              onReject={onReject}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
