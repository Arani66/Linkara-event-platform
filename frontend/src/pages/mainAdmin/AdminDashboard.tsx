import React, { useState, useEffect, useContext } from 'react'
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
import { ThemeContext } from '../../App'
import { useNavigate } from 'react-router-dom'
import { notificationAPI, type Notification } from '../../api/notification.api'

type ApprovalRequest = {
  id: number
  user_id: number
  email: string
  first_name: string
  requested_role: string
  company_name: string
  club_name: string
  proof_of_community: string
  psychographic: Record<string, string>
  interests: string[]
  status: string
  created_at: string
}

const mockApprovalStorageKey = 'adminMockApprovals'
const mockApprovalSessionKey = 'adminMockApprovalsSession'

const generateMockApprovalRequests = (): ApprovalRequest[] => {
  const baseId = Math.floor(Math.random() * 1000) + 100
  const now = Date.now()
  return [
    {
      id: baseId + 1,
      user_id: 2001,
      email: 'n.carter@example.com',
      first_name: 'Nina',
      requested_role: 'sponsor',
      company_name: 'Aurora Tech',
      club_name: '',
      proof_of_community: 'https://example.com/proof/aurora',
      psychographic: { industry: 'Technology', focus: 'STEM' },
      interests: ['AI', 'Robotics'],
      status: 'pending',
      created_at: new Date(now - 86400000).toISOString()
    },
    {
      id: baseId + 2,
      user_id: 2002,
      email: 'r.silva@example.com',
      first_name: 'Ravi',
      requested_role: 'community',
      company_name: '',
      club_name: 'Tech Innovators Society',
      proof_of_community: 'https://example.com/proof/tis',
      psychographic: { campus: 'Main', size: 'Large' },
      interests: ['Hackathons', 'Startups'],
      status: 'pending',
      created_at: new Date(now - 172800000).toISOString()
    },
    {
      id: baseId + 3,
      user_id: 2003,
      email: 'l.perera@example.com',
      first_name: 'Lakshmi',
      requested_role: 'sponsor',
      company_name: 'Evergreen Finance',
      club_name: '',
      proof_of_community: 'https://example.com/proof/evergreen',
      psychographic: { industry: 'Finance', focus: 'Education' },
      interests: ['Workshops', 'Mentorship'],
      status: 'pending',
      created_at: new Date(now - 259200000).toISOString()
    }
  ]
}

const loadMockApprovals = () => {
  const sessionId = sessionStorage.getItem('loginSessionId') || ''
  const storedSession = sessionStorage.getItem(mockApprovalSessionKey)
  const storedApprovals = sessionStorage.getItem(mockApprovalStorageKey)

  if (storedApprovals && storedSession === sessionId) {
    try {
      return JSON.parse(storedApprovals) as ApprovalRequest[]
    } catch {
      sessionStorage.removeItem(mockApprovalStorageKey)
    }
  }

  const freshApprovals = generateMockApprovalRequests()
  sessionStorage.setItem(mockApprovalStorageKey, JSON.stringify(freshApprovals))
  sessionStorage.setItem(mockApprovalSessionKey, sessionId)
  return freshApprovals
}

const persistMockApprovals = (nextApprovals: ApprovalRequest[]) => {
  sessionStorage.setItem(mockApprovalStorageKey, JSON.stringify(nextApprovals))
}

interface AdminDashboardProps {
  onLogout: () => void
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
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
  const [useMockApprovals, setUseMockApprovals] = useState(false)
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadApprovalCount, setUnreadApprovalCount] = useState(0)
  const [highlightRequestId, setHighlightRequestId] = useState<number | null>(null)

  const [events, setEvents] = useState<any[]>([
    {
      id: 1,
      title: 'IT SPORTS MEET 2025',
      date: 'Dec 19 - 1:15pm',
      location: 'Sports Ground',
      imageUrl: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&h=300&fit=crop',
      category: 'sports'
    },
    {
      id: 4,
      title: 'INNOVATION EXPO 2025',
      date: 'Dec 15 - 10:00am',
      location: 'Main Auditorium',
      imageUrl: 'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800&h=500&fit=crop',
      category: 'tech'
    },
    {
      id: 2,
      title: 'CHRISTMAS CAROLS',
      date: 'Dec 10 - 5:30pm',
      location: 'Broadcast Club',
      imageUrl: 'https://images.unsplash.com/photo-1482517967863-00e15c9b44be?w=800&h=500&fit=crop',
      category: 'entertainment'
    },
    {
      id: 3,
      title: "SALLY'S MANOR 2025",
      date: 'Feb 12 - 1:30pm',
      location: 'Broadcast Club',
      imageUrl: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=500&h=300&fit=crop',
      category: 'entertainment'
    }
  ])
  const [filteredEvents, setFilteredEvents] = useState<any[]>(events)
  const [eventsSearchQuery, setEventsSearchQuery] = useState('')
  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false)
  const [communityStatuses, setCommunityStatuses] = useState<Record<string, 'monitored' | 'good' | null>>({})
  const [selectedCommunity, setSelectedCommunity] = useState<string | null>(null)

  const communityFallbackLogo = ieeeLogo
  const adminCommunities = [
    {
      name: 'IEEE',
      institution: 'Informatics Institute of Technology',
      logo: ieeeLogo
    },
    {
      name: 'IET',
      institution: 'Informatics Institute of Technology',
      logo: ietLogo || communityFallbackLogo
    },
    {
      name: 'Vertex',
      institution: 'Informatics Institute of Technology',
      logo: vertexLogo || communityFallbackLogo
    },
    {
      name: 'Robot Nexus',
      institution: 'Informatics Institute of Technology',
      logo: robotNexusLogo || communityFallbackLogo
    }
  ]

  useEffect(() => {
    fetchRequests()
    fetchNotifications()
    setFilteredEvents(events)
  }, [])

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
        event.category.toLowerCase().includes(searchLower)
      )
    })
    setFilteredEvents(filtered)
  }

  // Button handlers
  const handleCreateEvent = () => {
    alert('Create event functionality - coming soon!')
    // TODO: Open create event modal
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
    if (unreadApprovalCount > 0) {
      alert(`You have ${unreadApprovalCount} new approval request${unreadApprovalCount > 1 ? 's' : ''}!`)
      setActiveTab('approvals')
    } else {
      alert('No new notifications')
    }
  }

  // When clicking a specific notification item, navigate to approvals tab and highlight that request
  const handleNotificationClick = (requestId: number) => {
    setActiveTab('approvals')
    setHighlightRequestId(requestId)
    // Clear highlight after animation
    setTimeout(() => setHighlightRequestId(null), 3000)
  }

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
        const fallbackRequests = loadMockApprovals()
        setRequests(fallbackRequests)
        setFilteredRequests(fallbackRequests)
        setUseMockApprovals(true)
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
      if (serverRequests.length > 0) {
        setRequests(serverRequests)
        setFilteredRequests(serverRequests)
        setUseMockApprovals(false)
      } else {
        const fallbackRequests = loadMockApprovals()
        setRequests(fallbackRequests)
        setFilteredRequests(fallbackRequests)
        setUseMockApprovals(true)
      }
    } catch (err) {
      const fallbackRequests = loadMockApprovals()
      setRequests(fallbackRequests)
      setFilteredRequests(fallbackRequests)
      setUseMockApprovals(true)
      setError(null)
    } finally {
      setLoading(false)
    }
  }

  async function handleApprove(requestId: number) {
    if (useMockApprovals) {
      const nextRequests = requests.filter(r => r.id !== requestId)
      setRequests(nextRequests)
      setFilteredRequests(nextRequests)
      persistMockApprovals(nextRequests)
      return
    }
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
      setRequests(prev => prev.filter(r => r.id !== requestId))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to approve')
    } finally {
      setProcessing(null)
    }
  }

  async function handleReject(requestId: number) {
    if (useMockApprovals) {
      const nextRequests = requests.filter(r => r.id !== requestId)
      setRequests(nextRequests)
      setFilteredRequests(nextRequests)
      persistMockApprovals(nextRequests)
      return
    }
    setProcessing(requestId)
    try {
      const token = localStorage.getItem('token')
      const res = await fetch(`/api/admin/approval-requests/${requestId}/reject`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      if (!res.ok) throw new Error('Failed to reject')
      setRequests(prev => prev.filter(r => r.id !== requestId))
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
      onEventDelete={(id) => setEvents(events.filter(e => e.id !== id))}
      onRightPanelOpen={setIsRightPanelOpen}
      isRightPanelOpen={isRightPanelOpen}
      notifications={approvalNotifications}
      onNotificationClick={handleNotificationClick}
    />
  )

  const sponsorsContent = (
    <>
      <AdminSponsorsPage
        notifications={approvalNotifications}
        onNotificationClick={handleNotificationClick}
      />
    </>
  )

  const communitiesContent = (
    <AdminCommunitiesPage
      communities={adminCommunities}
      approvalSearchQuery={approvalSearchQuery}
      setApprovalSearchQuery={setApprovalSearchQuery}
      communityStatuses={communityStatuses}
      onStatusChange={(community, status) => setCommunityStatuses((prev) => ({ ...prev, [community]: status }))}
      onSearch={handleApprovalSearch}
      onHelp={handleHelp}
      onNotifications={handleNotifications}
      onSettings={handleSettings}
      communityFallbackLogo={communityFallbackLogo}
      notifications={approvalNotifications}
      onNotificationClick={handleNotificationClick}
    />
  )

  return (
    <div className={`h-screen w-screen flex overflow-hidden ${isDarkMode ? 'bg-slate-950' : 'bg-white'}`}>
      <AdminSidebar active={activeTab} onSelect={setActiveTab} onLogout={onLogout} />

      <div
        className="flex-1 h-full overflow-y-auto overscroll-contain overflow-x-hidden hide-vertical-scrollbar md:ml-64"
      >
        {activeTab === 'approvals' ? (
          <div className="w-full h-full">
            {approvalsContent}
          </div>
        ) : activeTab === 'events' ? (
          <div className="w-full h-full">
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
    </div>
  )
}