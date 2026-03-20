import React, { useState } from 'react';
import AdminTopbar from '../../components/mainAdmin/AdminTopbar';
import CommunityAdminHomePage from '../community/CommunityAdminHomePage';
import { useTheme } from '../../App';

interface Community {
  id: number;
  name: string;
  institution: string;
  logo: string;
}

interface AdminCommunitiesPageProps {
  communities: Community[];
  approvalSearchQuery: string;
  setApprovalSearchQuery: (query: string) => void;
  communityStatuses: Record<number, 'monitored' | 'good' | null>;
  onStatusChange: (communityId: number, status: 'monitored' | 'good') => void;
  onSearch: (query: string) => void;
  onHelp: () => void;
  onNotifications: () => void;
  onSettings: () => void;
  communityFallbackLogo: string;
  notifications?: { id: number; name: string; email: string; role?: string }[];
  onNotificationClick?: (id: number) => void;
  isSidebarOpen?: boolean;
  onSidebarToggle?: () => void;
}

const AdminCommunitiesPage: React.FC<AdminCommunitiesPageProps> = ({
  communities,
  approvalSearchQuery,
  setApprovalSearchQuery,
  communityStatuses,
  onStatusChange,
  onSearch,
  onHelp,
  onNotifications,
  onSettings,
  communityFallbackLogo,
  notifications = [],
  onNotificationClick,
  isSidebarOpen = false,
  onSidebarToggle = () => {},
}) => {
  const { isDarkMode } = useTheme();
  const [selectedCommunity, setSelectedCommunity] = useState<{ id: number; name: string } | null>(null);

  return (
    <>
      <AdminTopbar
        searchText={approvalSearchQuery}
        setSearchText={setApprovalSearchQuery}
        showCreateButton={false}
        onSearch={onSearch}
        onHelp={onHelp}
        onNotifications={onNotifications}
        onSettings={onSettings}
        notifications={notifications}
        onNotificationClick={onNotificationClick}
        isSidebarOpen={isSidebarOpen}
        onSidebarToggle={onSidebarToggle}
      />

      <div className={`px-4 sm:px-6 lg:px-12 py-6 pb-10 ${isDarkMode ? 'bg-slate-950' : ''}`}>
        {selectedCommunity ? (
          <div className="admin-community-preview">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedCommunity.name}</h2>
                <p className={isDarkMode ? 'text-slate-400' : 'text-gray-600'}>Community feed preview</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCommunity(null)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${isDarkMode
                    ? 'border-slate-700 text-slate-200 hover:border-emerald-400'
                    : 'border-gray-200 text-gray-700 hover:border-emerald-500'
                  }`}
              >
                Back to communities
              </button>
            </div>
            <div className={`mb-4 rounded-lg border px-4 py-3 text-sm ${isDarkMode ? 'border-amber-500/40 bg-amber-900/20 text-amber-200' : 'border-amber-200 bg-amber-50 text-amber-800'}`}>
              Main admin can view community activity here, but cannot approve or reject volunteer/user join requests from this preview.
            </div>
            <style>
              {`.admin-community-preview aside { display: none !important; }`}
            </style>
            <div className="rounded-xl overflow-hidden border border-transparent">
              <CommunityAdminHomePage previewCommunityId={selectedCommunity.id} />
            </div>
          </div>
        ) : (
          <>
            <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Communities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {communities.map((community) => {
                const status = communityStatuses[community.id] || null
                const statusLabel = status === 'monitored' ? 'Monitored' : status === 'good' ? 'Good' : ''

                return (
                  <div
                    key={community.name}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedCommunity({ id: community.id, name: community.name })}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedCommunity({ id: community.id, name: community.name })
                      }
                    }}
                    className={`text-left p-4 rounded-xl border shadow-sm transition-transform hover:-translate-y-1 ${isDarkMode
                        ? 'bg-slate-900 border-slate-800 hover:border-emerald-400'
                        : 'bg-white border-gray-200 hover:border-emerald-500'
                      }`}
                  >
                    <div className="flex flex-col gap-3">
                      <img
                        src={community.logo || communityFallbackLogo}
                        alt={community.name}
                        className="h-28 w-28 object-contain rounded-full self-center"
                      />
                      <div className="text-center">
                        <h3 className={`font-bold text-base ${isDarkMode ? 'text-slate-100' : 'text-gray-900'}`}>{community.name}</h3>
                        <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>{community.institution}</p>
                        {statusLabel ? (
                          <span className={`inline-flex mt-2 items-center justify-center px-2 py-0.5 rounded-full text-xs font-semibold ${isDarkMode
                              ? 'bg-emerald-900/40 text-emerald-200'
                              : 'bg-emerald-100 text-emerald-800'
                            }`}>
                            {statusLabel}
                          </span>
                        ) : null}
                      </div>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            onStatusChange(community.id, 'monitored')
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition ${isDarkMode
                              ? 'border-slate-700 text-slate-200 hover:border-emerald-400'
                              : 'border-gray-200 text-gray-700 hover:border-emerald-500'
                            }`}
                        >
                          Mark Monitored
                        </button>
                        <button
                          type="button"
                          onClick={(event) => {
                            event.stopPropagation()
                            onStatusChange(community.id, 'good')
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition ${isDarkMode
                              ? 'border-slate-700 text-slate-200 hover:border-emerald-400'
                              : 'border-gray-200 text-gray-700 hover:border-emerald-500'
                            }`}
                        >
                          Mark Good
                        </button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </>
  );
};

export default AdminCommunitiesPage;
