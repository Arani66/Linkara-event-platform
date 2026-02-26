import React from "react";
import { useTheme } from "../../../App";
import type { JoinRequest } from "../../../types/notification";

interface Props {
  request: JoinRequest;
  onAccept?: (id: number) => void;
  onReject?: (id: number) => void;
}

const NotificationItem: React.FC<Props> = ({ request, onAccept, onReject }) => {
  const { isDarkMode } = useTheme();

  return (
    <div
      className={`p-3 flex justify-between items-center border-b last:border-none
        ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}
    >
      <div>
        <p className="font-medium">{request.name}</p>
        <p className="text-xs text-gray-500">{request.email}</p>
      </div>

      <div className="flex gap-2 font-bold">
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
};

export default NotificationItem;
