import React, { useState, useEffect } from 'react'
import logo from '../assets/new_linkara_logo.png'

type ApprovalRequest = {
  id: number
  user_id: number
  email: string
  first_name: string
  requested_role: string
  company_name: string
  club_name: string
  proof_of_community: string
  status: string
  created_at: string
}

interface AdminDashboardProps {
  onLogout: () => void
}

export default function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [requests, setRequests] = useState<ApprovalRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [processing, setProcessing] = useState<number | null>(null)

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
        headers: {
          'Authorization': `Bearer ${token}`
        }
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

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to approve request')
      }

      // Remove the approved request from the list
      setRequests(prev => prev.filter(r => r.id !== requestId))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to approve request')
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
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to reject request')
      }

      // Remove the rejected request from the list
      setRequests(prev => prev.filter(r => r.id !== requestId))
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to reject request')
    } finally {
      setProcessing(null)
    }
  }

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        marginBottom: '2rem',
        paddingTop: '1rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <img 
            src={logo} 
            alt="Linkara" 
            style={{ 
              height: '50px', 
              width: 'auto'
            }} 
          />
          <div style={{ borderLeft: '2px solid #ddd', paddingLeft: '1rem' }}>
            <h2 style={{ margin: 0 }}>Admin Dashboard</h2>
            <p style={{ color: '#666', margin: '0.5rem 0 0 0' }}>Manage role approval requests</p>
          </div>
        </div>
        <button className="btn" onClick={onLogout}>Sign Out</button>
      </div>

      {loading && <div>Loading requests...</div>}
      {error && <div className="error" style={{ marginBottom: '1rem' }}>{error}</div>}

      {!loading && requests.length === 0 && (
        <div style={{ 
          padding: '3rem', 
          textAlign: 'center', 
          background: '#f5f5f5', 
          borderRadius: '8px',
          color: '#666'
        }}>
          No pending approval requests
        </div>
      )}

      {!loading && requests.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {requests.map(request => (
            <div 
              key={request.id} 
              style={{ 
                border: '1px solid #ddd', 
                borderRadius: '8px', 
                padding: '1.5rem',
                background: 'white'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <h3 style={{ margin: 0, fontSize: '1.1rem' }}>
                      {request.first_name || request.email}
                    </h3>
                    <span style={{ 
                      background: request.requested_role === 'sponsor' ? '#e3f2fd' : '#f3e5f5',
                      color: request.requested_role === 'sponsor' ? '#1976d2' : '#7b1fa2',
                      padding: '0.25rem 0.75rem',
                      borderRadius: '12px',
                      fontSize: '0.85rem',
                      fontWeight: '500'
                    }}>
                      {request.requested_role}
                    </span>
                  </div>
                  
                  <div style={{ color: '#666', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    <div><strong>Email:</strong> {request.email}</div>
                    {request.company_name && (
                      <div><strong>Company:</strong> {request.company_name}</div>
                    )}
                    {request.club_name && (
                      <div><strong>Club:</strong> {request.club_name}</div>
                    )}
                    {request.proof_of_community && (
                      <div><strong>Proof:</strong> {request.proof_of_community}</div>
                    )}
                    <div style={{ marginTop: '0.5rem', fontSize: '0.85rem', color: '#999' }}>
                      Requested on {new Date(request.created_at).toLocaleDateString()}
                    </div>
                  </div>

                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                      className="btn btn-primary"
                      onClick={() => handleApprove(request.id)}
                      disabled={processing === request.id}
                      style={{ 
                        background: '#4caf50',
                        border: 'none',
                        cursor: processing === request.id ? 'not-allowed' : 'pointer',
                        opacity: processing === request.id ? 0.6 : 1
                      }}
                    >
                      {processing === request.id ? 'Processing...' : 'Approve'}
                    </button>
                    <button 
                      className="btn"
                      onClick={() => handleReject(request.id)}
                      disabled={processing === request.id}
                      style={{ 
                        background: '#f44336',
                        color: 'white',
                        border: 'none',
                        cursor: processing === request.id ? 'not-allowed' : 'pointer',
                        opacity: processing === request.id ? 0.6 : 1
                      }}
                    >
                      {processing === request.id ? 'Processing...' : 'Reject'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
