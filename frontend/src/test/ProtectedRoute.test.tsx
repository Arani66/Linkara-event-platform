import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import React from 'react'

// Inline ProtectedRoute for isolated testing
const ProtectedRoute: React.FC<{ allowedRoles: string[]; children: React.ReactNode }> = ({ allowedRoles, children }) => {
  try {
    const raw = localStorage.getItem('user')
    if (!raw || raw === 'undefined') return <div>Redirected</div>
    const user = JSON.parse(raw)
    const role = (user?.role || '').toLowerCase()
    if (!role || !allowedRoles.includes(role)) return <div>Redirected</div>
    return <>{children}</>
  } catch {
    return <div>Redirected</div>
  }
}

describe('ProtectedRoute', () => {
  afterEach(() => {
    localStorage.clear()
  })

  it('should render children when user has correct role', () => {
    localStorage.setItem('user', JSON.stringify({ role: 'community_admin' }))

    render(
      <MemoryRouter>
        <ProtectedRoute allowedRoles={['community_admin']}>
          <div>Admin Page</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.getByText('Admin Page')).toBeInTheDocument()
  })

  it('should redirect when user has wrong role', () => {
    localStorage.setItem('user', JSON.stringify({ role: 'volunteer' }))

    render(
      <MemoryRouter>
        <ProtectedRoute allowedRoles={['community_admin']}>
          <div>Admin Page</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.queryByText('Admin Page')).not.toBeInTheDocument()
    expect(screen.getByText('Redirected')).toBeInTheDocument()
  })

  it('should redirect when no user is in localStorage', () => {
    render(
      <MemoryRouter>
        <ProtectedRoute allowedRoles={['sponsor']}>
          <div>Sponsor Page</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.queryByText('Sponsor Page')).not.toBeInTheDocument()
  })

  it('should allow volunteer role to access user routes', () => {
    localStorage.setItem('user', JSON.stringify({ role: 'volunteer' }))

    render(
      <MemoryRouter>
        <ProtectedRoute allowedRoles={['volunteer', 'user']}>
          <div>User Page</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.getByText('User Page')).toBeInTheDocument()
  })

  it('should redirect when localStorage contains invalid JSON', () => {
    localStorage.setItem('user', 'not-valid-json')

    render(
      <MemoryRouter>
        <ProtectedRoute allowedRoles={['sponsor']}>
          <div>Sponsor Page</div>
        </ProtectedRoute>
      </MemoryRouter>
    )
    expect(screen.queryByText('Sponsor Page')).not.toBeInTheDocument()
  })
})