import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import React, { useState } from 'react'

// Simplified notification panel for testing
const NotificationPanel: React.FC<{
  notifications: { id: number; name: string; email: string }[]
  onAccept: (id: number) => void
  onReject: (id: number) => void
}> = ({ notifications, onAccept, onReject }) => (
  <div>
    {notifications.length === 0 ? (
      <p>No new notifications</p>
    ) : (
      notifications.map((n) => (
        <div key={n.id}>
          <p>{n.name} wants to join</p>
          <button onClick={() => onAccept(n.id)}>Accept</button>
          <button onClick={() => onReject(n.id)}>Reject</button>
        </div>
      ))
    )}
  </div>
)

describe('NotificationPanel', () => {
  it('should display empty state when no notifications', () => {
    render(<NotificationPanel notifications={[]} onAccept={vi.fn()} onReject={vi.fn()} />)
    expect(screen.getByText('No new notifications')).toBeInTheDocument()
  })

  it('should render join request with user name', () => {
    const notifications = [{ id: 1, name: 'John Doe', email: 'john@test.com' }]
    render(<NotificationPanel notifications={notifications} onAccept={vi.fn()} onReject={vi.fn()} />)
    expect(screen.getByText('John Doe wants to join')).toBeInTheDocument()
  })

  it('should call onAccept with correct id when Accept is clicked', () => {
    const onAccept = vi.fn()
    const notifications = [{ id: 1, name: 'John Doe', email: 'john@test.com' }]
    render(<NotificationPanel notifications={notifications} onAccept={onAccept} onReject={vi.fn()} />)

    fireEvent.click(screen.getByText('Accept'))
    expect(onAccept).toHaveBeenCalledWith(1)
  })

  it('should call onReject with correct id when Reject is clicked', () => {
    const onReject = vi.fn()
    const notifications = [{ id: 1, name: 'John Doe', email: 'john@test.com' }]
    render(<NotificationPanel notifications={notifications} onAccept={vi.fn()} onReject={onReject} />)

    fireEvent.click(screen.getByText('Reject'))
    expect(onReject).toHaveBeenCalledWith(1)
  })

  it('should render multiple notifications', () => {
    const notifications = [
      { id: 1, name: 'John Doe', email: 'john@test.com' },
      { id: 2, name: 'Jane Smith', email: 'jane@test.com' }
    ]
    render(<NotificationPanel notifications={notifications} onAccept={vi.fn()} onReject={vi.fn()} />)

    expect(screen.getByText('John Doe wants to join')).toBeInTheDocument()
    expect(screen.getByText('Jane Smith wants to join')).toBeInTheDocument()
  })
})