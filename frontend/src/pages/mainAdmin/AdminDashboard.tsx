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
import AdminTopbar from '../../components/mainAdmin/AdminTopbar'
import Calendar from '../../components/Calendar'
import EventCard from '../../components/EventCard'
import AdminSponsorsPage from './AdminSponsorsPage'
import { ThemeContext } from '../../App'
import { useNavigate } from 'react-router-dom'
import CommunityAdminHomePage from '../community/CommunityAdminHomePage'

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
      title: 'SALLY\'S MANOR 2025',
      date: 'Feb 12 - 1:30pm',
      location: 'Broadcast Club',
      imageUrl: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=500&h=300&fit=crop',
      category: 'entertainment'
    }
  ])
  const [filteredEvents, setFilteredEvents] = useState<any[]>(events)
  const [eventsSearchQuery, setEventsSearchQuery] = useState('')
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
    setFilteredEvents(events)
  }, [])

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
    alert('Notifications panel - coming soon!\nYou currently have no new notifications.')
    // TODO: Show notifications panel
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

  useEffect(() => {
    fetchRequests()
    setFilteredEvents(events)
  }, [])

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

  const approvalsContent = (
    <>
      <AdminTopbar 
        searchText={approvalSearchQuery}
        setSearchText={setApprovalSearchQuery}
        showCreateButton={false}
        onSearch={handleApprovalSearch}
        onHelp={handleHelp}
        onNotifications={handleNotifications}
        onSettings={handleSettings}
      />
      
      <div className={`px-4 sm:px-6 lg:px-12 py-6 pb-10 ${isDarkMode ? 'bg-slate-950' : ''}`}>
        <div className="w-full space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
            <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Pending Approvals</h2>
            {!loading && requests.length > 0 && (
              <button 
                onClick={handleExportApprovals}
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
              {filteredRequests.map((request) => (
                <div key={request.id} className={`rounded-xl border p-6 shadow-sm ${isDarkMode ? 'border-slate-700 bg-slate-900' : 'border-gray-200 bg-white'}`}>
                  <div className="flex flex-col gap-4">
                    {/* Header */}
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2 flex-wrap">
                          <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{request.first_name || 'New User'}</h3>
                          <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                            request.requested_role === 'sponsor' ? 'bg-blue-50 text-blue-600' : 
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
                          onClick={() => handleApprove(request.id)} 
                          disabled={processing === request.id}
                        >
                          Approve
                        </button>
                        <button 
                          className="rounded-lg bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50" 
                          onClick={() => handleReject(request.id)} 
                          disabled={processing === request.id}
                        >
                          Reject
                        </button>
                      </div>
                    </div>

                    {/* Details Section */}
                    <div className={`border-t pt-4 space-y-3 ${isDarkMode ? 'border-slate-700' : 'border-gray-100'}`}>
                      {/* Sponsor Details */}
                      {request.requested_role === 'sponsor' && request.company_name && (
                        <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-blue-900/30' : 'bg-blue-50'}`}>
                          <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-blue-300' : 'text-blue-900'}`}>Company</div>
                          <div className={isDarkMode ? 'text-blue-200' : 'text-blue-800'}>{request.company_name}</div>
                        </div>
                      )}

                      {/* Community Admin Details */}
                      {request.requested_role === 'community_admin' && (
                        <div className="space-y-3">
                          {request.club_name && (
                            <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-purple-900/30' : 'bg-purple-50'}`}>
                              <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-purple-300' : 'text-purple-900'}`}>Club/Society Name</div>
                              <div className={isDarkMode ? 'text-purple-200' : 'text-purple-800'}>{request.club_name}</div>
                            </div>
                          )}
                          {request.proof_of_community && (
                            <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-purple-900/30' : 'bg-purple-50'}`}>
                              <div className={`text-xs font-semibold uppercase tracking-wide mb-1 ${isDarkMode ? 'text-purple-300' : 'text-purple-900'}`}>Proof of Community</div>
                              <div className={`break-words ${isDarkMode ? 'text-purple-200' : 'text-purple-800'}`}>{request.proof_of_community}</div>
                            </div>
                          )}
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

                      {/* Interests */}
                      {request.interests && Array.isArray(request.interests) && request.interests.length > 0 && (
                        <div className={`rounded-lg p-3 ${isDarkMode ? 'bg-emerald-900/30' : 'bg-emerald-50'}`}>
                          <div className={`text-xs font-semibold uppercase tracking-wide mb-2 ${isDarkMode ? 'text-emerald-300' : 'text-emerald-900'}`}>Interests</div>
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
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )

  const eventsContent = (
    <>
      <AdminTopbar 
        searchText={eventsSearchQuery}
        setSearchText={setEventsSearchQuery}
        showCreateButton={true}
        onSearch={handleEventsSearch}
        onHelp={handleHelp}
        onNotifications={handleNotifications}
        onSettings={handleSettings}
        onCreate={handleCreateEvent}
      />
      
      <div className={`px-4 sm:px-6 lg:px-12 py-6 pb-10 ${isDarkMode ? 'bg-slate-950' : 'bg-[#F8F9FA]'}`}>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3 space-y-8">
            <div>
              <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-slate-100' : 'text-[#04445F]'}`}>Ongoing Events</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.slice(0, 3).map((event) => (
                  <EventCard
                    key={event.id}
                    id={event.id}
                    title={event.title}
                    eventDate={event.date}
                    location={event.location}
                    imageUrl={event.imageUrl}
                    category={event.category}
                    onDelete={(id) => setEvents(events.filter(e => e.id !== id))}
                    onEdit={(id) => console.log('Edit', id)}
                    onHide={(id) => console.log('Hide', id)}
                  />
                ))}
              </div>
            </div>

            <div>
              <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-slate-100' : 'text-[#04445F]'}`}>Past Events</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredEvents.slice(3).map((event) => (
                  <EventCard
                    key={event.id}
                    id={event.id}
                    title={event.title}
                    eventDate={event.date}
                    location={event.location}
                    imageUrl={event.imageUrl}
                    category={event.category}
                    onDelete={(id) => setEvents(events.filter(e => e.id !== id))}
                    onEdit={(id) => console.log('Edit', id)}
                    onHide={(id) => console.log('Hide', id)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="hidden lg:flex flex-col gap-8">
            <div className={`p-6 rounded-xl shadow-sm border flex flex-col items-center justify-center text-center ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-emerald-600'}`}>
              <img
                src={logo}
                alt="Linkara logo"
                className="w-3/4 h-auto"
              />
            </div>
            <div className={`rounded-xl shadow-sm border overflow-hidden ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-100'}`}>
              <Calendar />
            </div>
          </div>
        </div>
      </div>
    </>
  )

  const sponsorsContent = (
    <>
      <AdminTopbar 
        searchText={approvalSearchQuery}
        setSearchText={setApprovalSearchQuery}
        showCreateButton={false}
        onSearch={handleApprovalSearch}
        onHelp={handleHelp}
        onNotifications={handleNotifications}
        onSettings={handleSettings}
      />
      
      <div className={`px-4 sm:px-6 lg:px-12 py-6 pb-10 ${isDarkMode ? 'bg-slate-950' : ''}`}>
        <AdminSponsorsPage />
      </div>
    </>
  )

  const communitiesContent = (
    <>
      <AdminTopbar 
        searchText={approvalSearchQuery}
        setSearchText={setApprovalSearchQuery}
        showCreateButton={false}
        onSearch={handleApprovalSearch}
        onHelp={handleHelp}
        onNotifications={handleNotifications}
        onSettings={handleSettings}
      />
      
      <div className={`px-4 sm:px-6 lg:px-12 py-6 pb-10 ${isDarkMode ? 'bg-slate-950' : ''}`}>
        {selectedCommunity ? (
          <div className="admin-community-preview">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>{selectedCommunity}</h2>
                <p className={isDarkMode ? 'text-slate-400' : 'text-gray-600'}>Community feed preview</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedCommunity(null)}
                className={`px-4 py-2 rounded-lg text-sm font-semibold border transition ${
                  isDarkMode
                    ? 'border-slate-700 text-slate-200 hover:border-emerald-400'
                    : 'border-gray-200 text-gray-700 hover:border-emerald-500'
                }`}
              >
                Back to communities
              </button>
            </div>
            <style>
              {`.admin-community-preview aside { display: none !important; }`}
            </style>
            <div className="rounded-xl overflow-hidden border border-transparent">
              <CommunityAdminHomePage />
            </div>
          </div>
        ) : (
          <>
            <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Communities</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
              {adminCommunities.map((community) => {
                const status = communityStatuses[community.name] || null
                const statusLabel = status === 'monitored' ? 'Monitored' : status === 'good' ? 'Good' : ''

                return (
                  <div
                    key={community.name}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedCommunity(community.name)}
                    onKeyDown={(event) => {
                      if (event.key === 'Enter' || event.key === ' ') {
                        event.preventDefault()
                        setSelectedCommunity(community.name)
                      }
                    }}
                    className={`text-left p-4 rounded-xl border shadow-sm transition-transform hover:-translate-y-1 ${
                      isDarkMode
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
                          <span className={`inline-flex mt-2 items-center justify-center px-2 py-0.5 rounded-full text-xs font-semibold ${
                            isDarkMode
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
                            setCommunityStatuses((prev) => ({ ...prev, [community.name]: 'monitored' }))
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition ${
                            isDarkMode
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
                            setCommunityStatuses((prev) => ({ ...prev, [community.name]: 'good' }))
                          }}
                          className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition ${
                            isDarkMode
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
  )

  // No horizontal scroll logic needed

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