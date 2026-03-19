import React, { useState, useEffect, useRef } from 'react';
import AdminTopbar from '../../components/mainAdmin/AdminTopbar';
import { useTheme } from '../../App';

type ApprovalRequest = {
  id: number
  user_id: number
  email: string
  first_name: string
  requested_role: string
  company_name: string
  company_website: string
  vision_mission: string
  club_name: string
  proof_of_community: string
  proof_document_url: string
  psychographic: Record<string, string>
  interests: string[]
  status: string
  created_at: string
}

interface AdminApprovalsPageProps {
  requests: ApprovalRequest[]
  filteredRequests: ApprovalRequest[]
  approvalSearchQuery: string
  setApprovalSearchQuery: (query: string) => void
  loading: boolean
  error: string | null
  processing: number | null
  onSearch: (query: string) => void
  onApprove: (id: number) => void
  onReject: (id: number) => void
  onExport: () => void
  onHelp: () => void
  onNotifications: () => void
  onSettings: () => void
  unreadApprovalCount?: number
  notifications?: { id: number; name: string; email: string; role?: string }[]
  onNotificationClick?: (id: number) => void
  highlightRequestId?: number | null
  highlightTrigger?: number
  isSidebarOpen?: boolean
  onSidebarToggle?: () => void
}

const AdminApprovalsPage: React.FC<AdminApprovalsPageProps> = ({
  requests,
  filteredRequests,
  approvalSearchQuery,
  setApprovalSearchQuery,
  loading,
  error,
  processing,
  onSearch,
  onApprove,
  onReject,
  onExport,
  onHelp,
  onNotifications,
  onSettings,
  unreadApprovalCount = 0,
  notifications = [],
  onNotificationClick,
  highlightRequestId = null,
  highlightTrigger = 0,
  isSidebarOpen = false,
  onSidebarToggle = () => {},
}) => {
  const { isDarkMode } = useTheme();
  const requestRefs = useRef<Record<number, HTMLDivElement | null>>({});

  // Scroll to and highlight a specific request when highlightRequestId changes
  useEffect(() => {
    if (highlightRequestId == null) return;
    const normalizedTargetId = Number(highlightRequestId);

    const scrollToTarget = () => {
      const byRef = requestRefs.current[normalizedTargetId];
      const byDom = document.querySelector(`[data-request-id="${normalizedTargetId}"]`) as HTMLDivElement | null;
      const target = byRef || byDom;

      if (!target) return false;

      const findScrollableParent = (el: HTMLElement | null): HTMLElement | null => {
        let current = el?.parentElement || null;
        while (current) {
          const style = window.getComputedStyle(current);
          const canScrollY = /(auto|scroll)/.test(style.overflowY || '');
          if (canScrollY && current.scrollHeight > current.clientHeight) {
            return current;
          }
          current = current.parentElement;
        }
        return null;
      };

      const scrollParent = findScrollableParent(target);
      if (scrollParent) {
        const parentRect = scrollParent.getBoundingClientRect();
        const targetRect = target.getBoundingClientRect();
        const currentTop = scrollParent.scrollTop;
        const offset = targetRect.top - parentRect.top;
        const desiredTop = currentTop + offset - (scrollParent.clientHeight / 2) + (target.clientHeight / 2);
        scrollParent.scrollTo({ top: Math.max(0, desiredTop), behavior: 'smooth' });
      }

      target.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'nearest' });
      return true;
    };

    if (!scrollToTarget()) {
      const timer = setTimeout(scrollToTarget, 180);
      return () => clearTimeout(timer);
    }
  }, [highlightRequestId, highlightTrigger, filteredRequests, loading]);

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
        <div className="w-full space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
            <div className="flex items-center gap-3">
              <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Pending Approvals</h2>
              {unreadApprovalCount > 0 && (
                <span className="inline-flex items-center justify-center px-3 py-1 text-sm font-bold text-white bg-red-500 rounded-full">
                  {unreadApprovalCount} New
                </span>
              )}
            </div>
            {!loading && requests.length > 0 && (
              <button
                onClick={onExport}
                className={`px-4 py-2 text-sm font-medium rounded-lg transition ${isDarkMode ? 'bg-slate-800 hover:bg-slate-700 text-slate-200' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
              >
                Export CSV
              </button>
            )}
          </div>
          {loading && <div className={isDarkMode ? 'text-slate-300' : ''}>Loading requests...</div>}
          {error && <div className="text-red-500 mb-4">{error}</div>}
          {!loading && requests.length === 0 && (
            <div className={`rounded-xl border border-dashed px-6 py-12 text-center shadow-sm ${isDarkMode ? 'border-slate-700 bg-slate-900 text-slate-400' : 'border-gray-200 bg-white text-gray-500'}`}>
              No pending approval requests
            </div>
          )}
          {!loading && filteredRequests.length > 0 && (
            <div className="space-y-4">
              {filteredRequests.map((request) => {
                const requestId = Number(request.id);
                return (
                <div
                  key={requestId}
                  ref={el => { requestRefs.current[requestId] = el; }}
                  data-request-id={requestId}
                  className={`rounded-xl border p-6 shadow-sm transition-all duration-500 ${
                    Number(highlightRequestId) === requestId
                      ? 'ring-2 ring-blue-500 border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                      : isDarkMode ? 'border-slate-700 bg-slate-900' : 'border-gray-200 bg-white'
                  }`}
                >
                  <div className="flex flex-col gap-4">
                    {/* Header */}
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2 flex-wrap">
                          <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{request.first_name || 'New User'}</h3>
                          <span className={`rounded-full px-3 py-1 text-sm font-medium ${request.requested_role === 'sponsor' ? 'bg-blue-50 text-blue-600' :
                            request.requested_role === 'community_admin' ? 'bg-purple-50 text-purple-700' :
                              'bg-gray-50 text-gray-600'
                            }`}>
                            {request.requested_role === 'community_admin' ? 'Club/Society' :
                              request.requested_role === 'sponsor' ? 'Sponsor' : request.requested_role}
                          </span>
                        </div>
                        <div className={`text-sm mb-1 ${isDarkMode ? 'text-slate-300' : 'text-gray-600'}`}>
                          <span className="font-medium">Email:</span> {request.email}
                        </div>
                        <div className={`text-xs ${isDarkMode ? 'text-slate-500' : 'text-gray-400'}`}>
                          Requested: {new Date(request.created_at).toLocaleDateString('en-US', {
                            year: 'numeric', month: 'short', day: 'numeric',
                            hour: '2-digit', minute: '2-digit'
                          })}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:opacity-50"
                          onClick={() => onApprove(requestId)}
                          disabled={processing === requestId}
                        >
                          Approve
                        </button>
                        <button
                          className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
                          onClick={() => onReject(requestId)}
                          disabled={processing === requestId}
                        >
                          Reject
                        </button>
                      </div>
                    </div>

                    {/* Details Section */}
                    <div className={`border-t pt-4 space-y-3 ${isDarkMode ? 'border-slate-700' : 'border-gray-100'}`}>
                      {/* Sponsor Details */}
                      {request.requested_role === 'sponsor' && (
                        <div className="space-y-3">
                          <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
                            <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-blue-300' : 'text-blue-900'}`}>Company</div>
                            <div className={isDarkMode ? 'text-blue-200' : 'text-blue-800'}>{request.company_name || <span className="italic opacity-50">Not provided</span>}</div>
                          </div>
                          <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
                            <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-blue-300' : 'text-blue-900'}`}>Company Website</div>
                            {request.company_website ? (
                              <a
                                href={request.company_website}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`underline break-words ${isDarkMode ? 'text-blue-300 hover:text-blue-200' : 'text-blue-600 hover:text-blue-800'}`}
                              >
                                {request.company_website}
                              </a>
                            ) : (
                              <div className={`italic opacity-50 ${isDarkMode ? 'text-blue-200' : 'text-blue-800'}`}>Not provided</div>
                            )}
                          </div>
                          <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
                            <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-blue-300' : 'text-blue-900'}`}>Vision & Mission</div>
                            {request.vision_mission ? (
                              <div className={`whitespace-pre-wrap ${isDarkMode ? 'text-blue-200' : 'text-blue-800'}`}>{request.vision_mission}</div>
                            ) : (
                              <div className={`italic opacity-50 ${isDarkMode ? 'text-blue-200' : 'text-blue-800'}`}>Not provided</div>
                            )}
                          </div>
                          <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
                            <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-blue-300' : 'text-blue-900'}`}>Proof Document</div>
                            {request.proof_document_url ? (
                              <a
                                href={request.proof_document_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-2 mt-1 px-4 py-2 text-sm font-medium rounded-lg transition ${
                                  isDarkMode
                                    ? 'bg-blue-700 hover:bg-blue-600 text-white'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                                }`}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
                                Download Proof
                              </a>
                            ) : (
                              <div className={`italic opacity-50 ${isDarkMode ? 'text-blue-200' : 'text-blue-800'}`}>No document uploaded</div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Community Admin Details */}
                      {request.requested_role === 'community_admin' && (
                        <div className="space-y-3">
                          <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-purple-900/30' : 'bg-purple-50'}`}>
                            <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-purple-300' : 'text-purple-900'}`}>Club/Society Name</div>
                            <div className={isDarkMode ? 'text-purple-200' : 'text-purple-800'}>{request.club_name || <span className="italic opacity-50">Not provided</span>}</div>
                          </div>
                          <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-purple-900/30' : 'bg-purple-50'}`}>
                            <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-purple-300' : 'text-purple-900'}`}>Proof of Community</div>
                            {request.proof_of_community ? (
                              <div className={`break-words ${isDarkMode ? 'text-purple-200' : 'text-purple-800'}`}>{request.proof_of_community}</div>
                            ) : (
                              <div className={`italic opacity-50 ${isDarkMode ? 'text-purple-200' : 'text-purple-800'}`}>Not provided</div>
                            )}
                          </div>
                          <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-purple-900/30' : 'bg-purple-50'}`}>
                            <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-purple-300' : 'text-purple-900'}`}>Proof Document</div>
                            {request.proof_document_url ? (
                              <a
                                href={request.proof_document_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-2 mt-1 px-4 py-2 text-sm font-medium rounded-lg transition ${
                                  isDarkMode
                                    ? 'bg-purple-700 hover:bg-purple-600 text-white'
                                    : 'bg-purple-600 hover:bg-purple-700 text-white'
                                }`}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3M3 17V7a2 2 0 012-2h6l2 2h6a2 2 0 012 2v8a2 2 0 01-2 2H5a2 2 0 01-2-2z" /></svg>
                                Download Proof Document
                              </a>
                            ) : (
                              <div className={`italic opacity-50 ${isDarkMode ? 'text-purple-200' : 'text-purple-800'}`}>No document uploaded</div>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Psychographic Data */}
                      {request.psychographic && Object.keys(request.psychographic).length > 0 && (
                        <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-slate-800' : 'bg-gray-50'}`}>
                          <div className={`text-xs font-semibold uppercase tracking-wide mb-2 ${isDarkMode ? 'text-slate-200' : 'text-gray-900'}`}>Preferences</div>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(request.psychographic).map(([key, value]) => (
                              <span key={key} className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium border ${isDarkMode ? 'bg-slate-700 text-slate-200 border-slate-600' : 'bg-white text-gray-700 border-gray-200'}`}>
                                {String(value).replace(/_/g, ' ')}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interests / Industry Fields */}
                      {request.interests && Array.isArray(request.interests) && request.interests.length > 0 && (
                        <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-emerald-900/30' : 'bg-emerald-50'}`}>
                          <div className={`text-xs font-semibold uppercase tracking-wide mb-2 ${isDarkMode ? 'text-emerald-300' : 'text-emerald-900'}`}>
                            {request.requested_role === 'sponsor' ? 'Industry Fields' : 'Interests'}
                          </div>
                          <div className="flex flex-wrap gap-2">
                            {request.interests.map((interest: string) => (
                              <span key={interest} className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${isDarkMode ? 'bg-emerald-900/50 text-emerald-200' : 'bg-emerald-100 text-emerald-800'}`}>
                                {interest.charAt(0).toUpperCase() + interest.slice(1)}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default AdminApprovalsPage;
