import React from "react";
import { useTheme } from "../../App";

export interface AdminApprovalNotification {
  id: number;
  name: string;
  email: string;
  role?: string;
}

interface Props {
  request: AdminApprovalNotification;
  onClick?: (id: number) => void;
}

const AdminNotificationItem: React.FC<Props> = ({ request, onClick }) => {
  const { isDarkMode } = useTheme();

  const handleActivate = () => {
    onClick?.(request.id);
  };

  return (
    <div
      role="button"
      tabIndex={0}
      onMouseDown={handleActivate}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleActivate();
        }
      }}
      className={`p-3 flex items-center gap-3 border-b last:border-none cursor-pointer transition
        ${isDarkMode ? "border-gray-700 hover:bg-gray-800" : "border-gray-200 hover:bg-gray-50"}`}
    >
      <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
        request.role === 'sponsor' ? 'bg-blue-500' : 'bg-purple-500'
      }`}>
        {request.name.charAt(0).toUpperCase()}
      </div>
      <div className="flex-1 min-w-0">
        <p className={`font-medium text-sm truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{request.name}</p>
        <p className={`text-xs truncate ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>{request.email}</p>
        {request.role && (
          <span className={`inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full ${
            request.role === 'sponsor' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'
          }`}>
            {request.role === 'community_admin' ? 'Club/Society' : request.role === 'sponsor' ? 'Sponsor' : request.role}
          </span>
        )}
      </div>
      <div className={`flex-shrink-0 text-xs font-medium ${isDarkMode ? 'text-blue-400' : 'text-blue-600'}`}>
        View →
      </div>
    </div>
  );
};

export default AdminNotificationItem;
