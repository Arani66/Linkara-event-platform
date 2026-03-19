import React, { useState, useEffect, useContext, useRef } from 'react'
// CSS for hiding vertical scrollbar (Webkit, Firefox, IE)
const hideScrollbarStyle = `
  .hide-vertical-scrollbar {
    scrollbar-width: none; /* Firefox */
    -ms-overflow-style: none; /* IE 10+ */
  }
  .hide-vertical-scrollbar::-webkit-scrollbar {
    display: none; /* Chrome, Safari, Opera */
  }
`;
import logo from '../../assets/new_linkara_logo.png'
import ieeeLogo from '../../assets/IEEE-Logo.png'
import ietLogo from '../../assets/green logo erasebg-transformed.png'
import vertexLogo from '../../assets/vertex for community2.jpg'
import robotNexusLogo from '../../assets/robotnexusvolunteer.jpg'
import AdminSidebar, { AdminNavKey } from '../../components/mainAdmin/AdminSidebar'
import AdminApprovalsPage from './AdminApprovalsPage'
import AdminEventsPage from './AdminEventsPage'
import AdminSponsorsPage from './AdminSponsorsPage'
import AdminCommunitiesPage from './AdminCommunitiesPage'
import CreateEvent from '../CreateEvent'
import { ThemeContext } from '../../App'
import { useNavigate } from 'react-router-dom'
import { notificationAPI } from '../../api/notification.api'
import { eventsAPI } from '../../api/events.api'
import type { AppNotification as Notification } from '../../types/notification'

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

interface AdminDashboardProps {
  onLogout: () => void
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const toAssetUrl = (rawPath: string | null | undefined): string => {
    const raw = String(rawPath || '').trim()
    if (!raw) return ''

    if (/^https?:\/\//i.test(raw)) {
      // Force current origin for localhost-hosted assets to avoid HTTPS mixed-content warnings.
      try {
        const parsed = new URL(raw)
        if (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
          return `${window.location.origin}${parsed.pathname}`
        }
      } catch {
        // Fall through and return raw if URL parsing fails
      }
      return raw
    }

    // Ignore stale local upload refs like "/uploads/<hash>" that have no extension.
    const rawNoQuery = raw.split('?')[0].split('#')[0]
    const localBase = rawNoQuery.replace(/\\\\/g, '/').replace(/^\/+/, '')
    const filename = localBase.split('/').pop() || ''
    const hasExtension = /\.[a-z0-9]{2,5}$/i.test(filename)
    if (localBase.startsWith('uploads/') && !hasExtension) {
      return ''
    }

    const normalized = raw.replace(/\\\\/g, '/').replace(/^\/+/, '')
    return `/${normalized}`
  }

  // Inject style tag for scrollbar hiding
  useEffect(() => {
    const style = document.createElement('style');
    style.innerHTML = hideScrollbarStyle;
    document.head.appendChild(style);
    return () => { document.head.removeChild(style); };
  }, []);
  const themeContext = useContext(ThemeContext)
  const isDarkMode = themeContext?.isDarkMode ?? false
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<AdminNavKey>('approvals')
  const [requests, setRequests] = useState<ApprovalRequest[]>([])
  const [filteredRequests, setFilteredRequests] = useState<ApprovalRequest[]>([])
  const [approvalSearchQuery, setApprovalSearchQuery] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState<number | null>(null)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadApprovalCount, setUnreadApprovalCount] = useState(0)
  const [highlightRequestId, setHighlightRequestId] = useState<number | null>(null)
  const [highlightTrigger, setHighlightTrigger] = useState(0)
  const clearHighlightTimerRef = useRef<number | null>(null)

  const [events, setEvents] = useState<any[]>([
    ])
  const [filteredEvents, setFilteredEvents] = useState<any[]>(events)
  const [eventsSearchQuery, setEventsSearchQuery] = useState('')
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false)
  const [communityStatuses, setCommunityStatuses] = useState<Record<number, 'monitored' | 'good' | null>>({})
  const [selectedCommunity, setSelectedCommunity] = useState<string | null>(null)
  const [adminCommunities, setAdminCommunities] = useState<any[]>([])
  const [isCreateEventOpen, setIsCreateEventOpen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)

  const communityFallbackLogo = ieeeLogo

  useEffect(() => {
    fetchRequests()
    fetchNotifications()
    fetchCommunities()
    fetchEvents()
  }, [])

  useEffect(() => {
    setFilteredEvents(events)
  }, [events])

  useEffect(() => {
    if (activeTab === 'approvals') {
      fetchRequests()
    }
  }, [activeTab])

  async function fetchEvents() {
    try {
      const allEvents = await eventsAPI.getAdminAllEvents()

      const mapped = (allEvents || []).map((e: any) => {
        const eventDate = e.event_date ? new Date(e.event_date).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short'
        }) : ''
        const eventTime = e.event_time ? String(e.event_time).slice(0, 5) : ''
        const date = eventTime ? `${eventDate} - ${eventTime}` : eventDate

        let imageUrl = ''
        if (Array.isArray(e.image_urls) && e.image_urls.length > 0) {
          imageUrl = toAssetUrl(e.image_urls[0])
        }

        return {
          id: e.id,
          title: e.heading,
          date,
          eventDate: eventDate,
          eventTime: eventTime,
          location: e.location || 'TBD',
          imageUrl,
          category: e.category || 'General',
          clubName: e.community_name || 'Community',
          institute: e.community_name || '',
          communityId: e.community_id,
          visibility: e.access_type === 'Public' ? 'Public' : 'Private',
          description: e.description || '',
          field_name: e.field_name || '',
          field_link: e.field_link || '',
        }
      })

      setEvents(mapped)
      setFilteredEvents(mapped)
    } catch (err) {
      console.error('Failed to fetch events:', err)
      setEvents([])
      setFilteredEvents([])
    }
  }

  // Fetch communities from API
  async function fetchCommunities() {
    try {
      const token = localStorage.getItem('token')
      if (!token) return

      const res = await fetch('/api/admin/communities', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (!res.ok) throw new Error('Failed to fetch communities')

      const data = await res.json()
      const communities = data.communities || []
      setAdminCommunities(communities)

      const initialStatuses = communities.reduce(
        (acc: Record<number, 'monitored' | 'good' | null>, community: any) => {
          acc[community.id] = (community.monitoringStatus as 'monitored' | 'good' | null) || null
          return acc
        },
        {},
      )
      setCommunityStatuses(initialStatuses)
    } catch (err) {
      console.error('Failed to fetch communities:', err)
      // Fallback to empty array on error
      setAdminCommunities([])
    }
  }

  async function handleCommunityStatusChange(communityId: number, status: 'monitored' | 'good') {
    const previous = communityStatuses[communityId] ?? null
    setCommunityStatuses(prev => ({ ...prev, [communityId]: status }))

    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('Not authenticated')

      const res = await fetch(`/api/admin/communities/${communityId}/status`, {
        method: 'PATCH',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      })

      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Failed to update community status')
      }
    } catch (err) {
      console.error('Failed to persist community status:', err)
      setCommunityStatuses(prev => ({ ...prev, [communityId]: previous }))
      alert(err instanceof Error ? err.message : 'Failed to update status')
    }
  }

  // Fetch notifications for admin
  async function fetchNotifications() {
    try {
      const allNotifications = await notificationAPI.getAll({ is_read: false })
      setNotifications(allNotifications)
      
      // Count unread approval request notifications
      const approvalCount = allNotifications.filter(
        n => n.type === 'approval_request' && !n.is_read
      ).length
      setUnreadApprovalCount(approvalCount)
    } catch (err) {
      console.error('Failed to fetch notifications:', err)
      setUnreadApprovalCount(0)
    }
  }

  // Search handlers
  const handleApprovalSearch = (query: string) => {
    setApprovalSearchQuery(query)
    const filtered = requests.filter(req => {
      const searchLower = query.toLowerCase()
      return (
        req.first_name?.toLowerCase().includes(searchLower) ||
        req.email.toLowerCase().includes(searchLower) ||
        req.requested_role.toLowerCase().includes(searchLower) ||
        req.company_name?.toLowerCase().includes(searchLower) ||
        req.club_name?.toLowerCase().includes(searchLower)
      )
    })
    setFilteredRequests(filtered)
  }

  const handleEventsSearch = (query: string) => {
    setEventsSearchQuery(query)
    const filtered = events.filter(event => {
      const searchLower = query.toLowerCase()
      return (
        event.title.toLowerCase().includes(searchLower) ||
        event.location.toLowerCase().includes(searchLower) ||
        event.category.toLowerCase().includes(searchLower) ||
        (event.clubName || '').toLowerCase().includes(searchLower)
      )
    })
    setFilteredEvents(filtered)
  }

  // Button handlers
  const handleCreateEvent = () => {
    const fallbackCommunityId =
      adminCommunities[0]?.id ?? events.find(e => e.communityId)?.communityId

    if (!fallbackCommunityId) {
      alert('No community found to attach this event. Please create a community first.')
      return
    }

    setIsCreateEventOpen(true)
  }

  const handleHelp = () => {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('Not authenticated')
      return
    }
    fetch('/api/admin/help', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        let message = 'Help & Support\n\n'
        data.faqs.forEach((faq: any) => {
          message += `Q: ${faq.question}\nA: ${faq.answer}\n\n`
        })
        message += `\nContact: ${data.contactEmail}\nDocs: ${data.documentationUrl}`
        alert(message)
      })
      .catch(err => alert('Failed to load help: ' + err.message))
  }

  const handleNotifications = () => {
    setActiveTab('approvals')
  }

  // When clicking a specific notification item, navigate to approvals tab and highlight that request
  const handleNotificationClick = (requestId: number) => {
    const normalizedId = Number(requestId)
    setActiveTab('approvals')
    // Reset search/filter so the requested card is guaranteed to be present.
    setApprovalSearchQuery('')
    setFilteredRequests(requests)

    // Reset first so clicking the same request repeatedly always retriggers effects.
    setHighlightRequestId(null)

    // Allow tab content to mount before attempting highlight/scroll.
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setHighlightRequestId(normalizedId)
        setHighlightTrigger(prev => prev + 1)
      })
    })

    if (clearHighlightTimerRef.current) {
      window.clearTimeout(clearHighlightTimerRef.current)
    }
    // Clear highlight after animation
    clearHighlightTimerRef.current = window.setTimeout(() => {
      setHighlightRequestId(null)
      clearHighlightTimerRef.current = null
    }, 5000)
  }

  useEffect(() => {
    return () => {
      if (clearHighlightTimerRef.current) {
        window.clearTimeout(clearHighlightTimerRef.current)
      }
    }
  }, [])

  const handleSettings = () => {
    const token = localStorage.getItem('token')
    if (!token) {
      alert('Not authenticated')
      return
    }
    fetch('/api/admin/settings', {
      headers: { 'Authorization': `Bearer ${token}` }
    })
      .then(res => res.json())
      .then(data => {
        alert(`Settings\n\nAdmin: ${data.settings.name}\nEmail: ${data.settings.email}\n\nFull settings panel coming soon!`)
      })
      .catch(err => alert('Failed to load settings: ' + err.message))
  }

  const handleExportApprovals = () => {
    const csv = [
      ['Name', 'Email', 'Role', 'Company', 'Club', 'Status', 'Date'].join(','),
      ...filteredRequests.map(req => [
        req.first_name || 'N/A',
        req.email,
        req.requested_role,
        req.company_name || 'N/A',
        req.club_name || 'N/A',
        req.status,
        new Date(req.created_at).toLocaleDateString()
      ].join(','))
    ].join('\n')

    const blob = new Blob([csv], { type: 'text/csv' })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `approvals-${new Date().getTime()}.csv`
    a.click()
  }

  async function fetchRequests() {
    setLoading(true)
    setError(null)
    try {
      const token = localStorage.getItem('token')
      if (!token) {
        setRequests([])
        setFilteredRequests([])
        setLoading(false)
        return
      }

      const res = await fetch('/api/admin/approval-requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to fetch requests')
      }

      const data = await res.json()
      const serverRequests = data.requests || []
      setRequests(serverRequests)
      setFilteredRequests(serverRequests)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch requests')
      setRequests([])
      setFilteredRequests([])
    } finally {
      setLoading(false)
    }
  }

  async function handleApprove(requestId: number) {
    setProcessing(requestId)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/admin/approval-requests/${requestId}/approve`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      if (!res.ok) throw new Error('Failed to approve')

      // Optimistically remove the processed request, then sync from server.
      setRequests(prev => prev.filter(r => String(r.id) !== String(requestId)))
      setFilteredRequests(prev => prev.filter(r => String(r.id) !== String(requestId)))

      await Promise.all([fetchRequests(), fetchNotifications(), fetchCommunities()])
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to approve')
    } finally {
      setProcessing(null)
    }
  }

  async function handleReject(requestId: number) {
    setProcessing(requestId)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/admin/approval-requests/${requestId}/reject`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed to reject')

      // Optimistically remove the processed request, then sync from server.
      setRequests(prev => prev.filter(r => String(r.id) !== String(requestId)))
      setFilteredRequests(prev => prev.filter(r => String(r.id) !== String(requestId)))

      await Promise.all([fetchRequests(), fetchNotifications(), fetchCommunities()])
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to reject')
    } finally {
      setProcessing(null)
    }
  }

  // Convert approval requests to notification format for TopBar bell icon
  const approvalNotifications = requests.map(req => ({
    id: req.id,
    name: req.first_name || 'New User',
    email: req.email,
    role: req.requested_role
  }))

  const approvalsContent = (
    <AdminApprovalsPage
      requests={requests}
      filteredRequests={filteredRequests}
      approvalSearchQuery={approvalSearchQuery}
      setApprovalSearchQuery={setApprovalSearchQuery}
      loading={loading}
      error={error}
      processing={processing}
      onSearch={handleApprovalSearch}
      onApprove={handleApprove}
      onReject={handleReject}
      onExport={handleExportApprovals}
      onHelp={handleHelp}
      onNotifications={handleNotifications}
      onSettings={handleSettings}
      unreadApprovalCount={unreadApprovalCount}
      notifications={approvalNotifications}
      onNotificationClick={handleNotificationClick}
      highlightRequestId={highlightRequestId}
      highlightTrigger={highlightTrigger}
      isSidebarOpen={isSidebarOpen}
      onSidebarToggle={() => setIsSidebarOpen(prev => !prev)}
    />
  )

  const eventsContent = (
    <AdminEventsPage
      filteredEvents={filteredEvents}
      eventsSearchQuery={eventsSearchQuery}
      setEventsSearchQuery={setEventsSearchQuery}
      onSearch={handleEventsSearch}
      onCreate={handleCreateEvent}
      onHelp={handleHelp}
      onNotifications={handleNotifications}
      onSettings={handleSettings}
      onEventDelete={async (id) => {
        try {
          const token = localStorage.getItem('token')
          await fetch(`/api/events1/${id}`, {
            method: 'DELETE',
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
          })
          const next = events.filter(e => e.id !== id)
          setEvents(next)
          setFilteredEvents(prev => prev.filter(e => e.id !== id))
        } catch (err) {
          console.error('Failed to delete event:', err)
        }
      }}
      onRightPanelOpen={setIsRightPanelOpen}
      isRightPanelOpen={isRightPanelOpen}
      notifications={approvalNotifications}
      onNotificationClick={handleNotificationClick}
      isSidebarOpen={isSidebarOpen}
      onSidebarToggle={() => setIsSidebarOpen(prev => !prev)}
    />
  )

  const sponsorsContent = (
    <>
      <AdminSponsorsPage
        notifications={approvalNotifications}
        onNotificationClick={handleNotificationClick}
        isSidebarOpen={isSidebarOpen}
        onSidebarToggle={() => setIsSidebarOpen(prev => !prev)}
      />
    </>
  )

  const communitiesContent = (
    <AdminCommunitiesPage
      communities={adminCommunities}
      approvalSearchQuery={approvalSearchQuery}
      setApprovalSearchQuery={setApprovalSearchQuery}
      communityStatuses={communityStatuses}
      onStatusChange={handleCommunityStatusChange}
      onSearch={handleApprovalSearch}
      onHelp={handleHelp}
      onNotifications={handleNotifications}
      onSettings={handleSettings}
      communityFallbackLogo={communityFallbackLogo}
      notifications={approvalNotifications}
      onNotificationClick={handleNotificationClick}
      isSidebarOpen={isSidebarOpen}
      onSidebarToggle={() => setIsSidebarOpen(prev => !prev)}
    />
  )

  return (
    <div className={`h-screen w-screen flex overflow-hidden ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
      <AdminSidebar
        active={activeTab}
        onSelect={setActiveTab}
        onLogout={onLogout}
        isMobileOpen={isSidebarOpen}
        onMobileToggle={() => setIsSidebarOpen(prev => !prev)}
        showMobileToggleButton={false}
      />

      <div
        className={`flex-1 h-full overscroll-contain overflow-x-hidden md:ml-64 md:border-l ${
          activeTab === 'events'
            ? 'overflow-hidden'
            : 'overflow-y-auto hide-vertical-scrollbar'
        } ${isDarkMode ? 'md:border-gray-700/55' : 'md:border-[#04445F]/15'}`}
      >
        {activeTab === 'approvals' ? (
          <div className="w-full h-full">
            {approvalsContent}
          </div>
        ) : activeTab === 'events' ? (
          <div className="w-full h-full flex flex-col">
            {eventsContent}
          </div>
        ) : activeTab === 'sponsors' ? (
          <div className="w-full h-full">
            {sponsorsContent}
          </div>
        ) : activeTab === 'communities' ? (
          <div className="w-full h-full">
            {communitiesContent}
          </div>
        ) : (
          <div className="w-full h-full">
            {approvalsContent}
          </div>
        )}
      </div>

      <CreateEvent
        isOpen={isCreateEventOpen}
        communityId={adminCommunities[0]?.id ?? events.find(e => e.communityId)?.communityId ?? 0}
        onCancel={() => setIsCreateEventOpen(false)}
        onSubmit={async () => {
          await fetchEvents()
          setIsCreateEventOpen(false)
        }}
      />
    </div>
  )
}