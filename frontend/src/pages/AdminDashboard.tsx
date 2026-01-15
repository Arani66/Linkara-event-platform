import React, { useState, useEffect } from 'react'
import logo from '../assets/new_linkara_logo.png'
import AdminSidebar, { AdminNavKey } from '../components/AdminSidebar'
import Topbar from '../components/Topbar'
import Calendar from '../components/Calendar'
import EventCard from '../components/EventCard'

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

interface AdminDashboardProps {
  onLogout: () => void
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<AdminNavKey>('events')
  const [requests, setRequests] = useState<ApprovalRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState<number | null>(null)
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

  useEffect(() => {
    fetchRequests()
  }, [])

  async function fetchRequests() {
    setLoading(true)
    setError(null)
    try {
      const token = localStorage.getItem('token')
      if (!token) throw new Error('No authentication token')

      const res = await fetch('/api/admin/approval-requests', {
        headers: { 'Authorization': `Bearer ${token}` }
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to fetch requests')
      }

      const data = await res.json()
      setRequests(data.requests || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch requests')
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
      setRequests(prev => prev.filter(r => r.id !== requestId))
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
      setRequests(prev => prev.filter(r => r.id !== requestId))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to reject')
    } finally {
      setProcessing(null)
    }
  }

  const approvalsContent = (
    <>
      <Topbar showCreateButton={false} />
      
      <div className="px-6 lg:px-12 py-6">
        <div className="w-full space-y-4">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Pending Approvals</h2>
          {loading && <div>Loading requests...</div>}
          {error && <div className="text-red-500 mb-4">{error}</div>}
          {!loading && requests.length === 0 && (
            <div className="rounded-xl border border-dashed border-gray-200 bg-white px-6 py-12 text-center text-gray-500 shadow-sm">
              No pending approval requests
            </div>
          )}
          {!loading && requests.length > 0 && (
            <div className="space-y-4">
              {requests.map((request) => (
                <div key={request.id} className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                  <div className="flex flex-col gap-4">
                    {/* Header */}
                    <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                      <div className="flex-1">
                        <div className="mb-2 flex items-center gap-2 flex-wrap">
                          <h3 className="text-xl font-semibold text-gray-900">{request.first_name || 'New User'}</h3>
                          <span className={`rounded-full px-3 py-1 text-sm font-medium ${
                            request.requested_role === 'sponsor' ? 'bg-blue-50 text-blue-600' : 
                            request.requested_role === 'community_admin' ? 'bg-purple-50 text-purple-700' : 
                            'bg-gray-50 text-gray-600'
                          }`}>
                            {request.requested_role === 'community_admin' ? 'Club/Society' : 
                             request.requested_role === 'sponsor' ? 'Sponsor' : request.requested_role}
                          </span>
                        </div>
                        <div className="text-sm text-gray-600 mb-1">
                          <span className="font-medium">Email:</span> {request.email}
                        </div>
                        <div className="text-xs text-gray-400">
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
                    <div className="border-t border-gray-100 pt-4 space-y-3">
                      {/* Sponsor Details */}
                      {request.requested_role === 'sponsor' && request.company_name && (
                        <div className="bg-blue-50 rounded-lg p-3">
                          <div className="text-xs font-semibold text-blue-900 uppercase tracking-wide mb-1">Company</div>
                          <div className="text-sm text-blue-800">{request.company_name}</div>
                        </div>
                      )}

                      {/* Community Admin Details */}
                      {request.requested_role === 'community_admin' && (
                        <div className="space-y-3">
                          {request.club_name && (
                            <div className="bg-purple-50 rounded-lg p-3">
                              <div className="text-xs font-semibold text-purple-900 uppercase tracking-wide mb-1">Club/Society Name</div>
                              <div className="text-sm text-purple-800">{request.club_name}</div>
                            </div>
                          )}
                          {request.proof_of_community && (
                            <div className="bg-purple-50 rounded-lg p-3">
                              <div className="text-xs font-semibold text-purple-900 uppercase tracking-wide mb-1">Proof of Community</div>
                              <div className="text-sm text-purple-800 break-words">{request.proof_of_community}</div>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Psychographic Data */}
                      {request.psychographic && Object.keys(request.psychographic).length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="text-xs font-semibold text-gray-900 uppercase tracking-wide mb-2">Preferences</div>
                          <div className="flex flex-wrap gap-2">
                            {Object.entries(request.psychographic).map(([key, value]) => (
                              <span key={key} className="inline-flex items-center rounded-full bg-white px-3 py-1 text-xs font-medium text-gray-700 border border-gray-200">
                                {String(value).replace(/_/g, ' ')}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Interests */}
                      {request.interests && Array.isArray(request.interests) && request.interests.length > 0 && (
                        <div className="bg-emerald-50 rounded-lg p-3">
                          <div className="text-xs font-semibold text-emerald-900 uppercase tracking-wide mb-2">Interests</div>
                          <div className="flex flex-wrap gap-2">
                            {request.interests.map((interest: string) => (
                              <span key={interest} className="inline-flex items-center rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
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
      <Topbar showCreateButton={true} />
      
      <div className="px-6 lg:px-12 py-6">
        <div className="flex flex-col lg:flex-row gap-10">
        
        {/* Left Side: Your Events */}
        <div className="flex-1">
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-gray-900">Your Events</h3>
          </div>
          
          {/* Grid matching the 3-column layout of your design */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-8">
            {events.map((event) => (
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

        {/* Right Side: Calendar Sidebar */}
        <div className="w-full lg:w-[340px] flex-shrink-0">
          {/* Empty Space above calendar as requested */}
          <div className="mt-16 bg-white rounded-3xl border border-gray-100 p-5 shadow-sm">
            <Calendar />
          </div>
        </div>
      </div>
      </div>
    </>
  )

  return (
    <div className="h-screen w-full bg-white flex overflow-hidden">
      <AdminSidebar active={activeTab} onSelect={setActiveTab} onLogout={onLogout} />

      <div className="flex-1 h-full overflow-auto md:ml-64">
        {activeTab === 'approvals' ? (
          <div className="w-full h-full">
            {approvalsContent}
          </div>
        ) : (
          <div className="w-full h-full">
            {eventsContent}
          </div>
        )}
      </div>
    </div>
  )
}