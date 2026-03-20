import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import React from 'react'
import SignIn from '../pages/SignIn'

// Mock the fetch API
const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

describe('SignIn Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorage.clear()
  })

  it('should render email and password input fields', () => {
    render(<SignIn />)
    expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Enter your password')).toBeInTheDocument()
  })

  it('should render the Continue button', () => {
    render(<SignIn />)
    expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument()
  })

  it('should show Signing in… text when loading', async () => {
    mockFetch.mockImplementation(() => new Promise(() => {})) // never resolves
    render(<SignIn />)

    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'test@test.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'password123' }
    })
    fireEvent.click(screen.getByRole('button', { name: /continue/i }))

    await waitFor(() => {
      expect(screen.getByText('Signing in…')).toBeInTheDocument()
    })
  })

  it('should display error message when signin fails', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'Invalid credentials' })
    })

    render(<SignIn />)

    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'wrong@test.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'wrongpassword' }
    })
    fireEvent.click(screen.getByRole('button', { name: /continue/i }))

    await waitFor(() => {
      expect(screen.getByText('Invalid credentials')).toBeInTheDocument()
    })
  })

  it('should store token in localStorage on successful signin', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        data: {
          user: { id: 1, email: 'test@test.com', role: 'volunteer' },
          token: 'fake-jwt-token'
        }
      })
    })

    const onSuccess = vi.fn()
    render(<SignIn onSuccess={onSuccess} />)

    fireEvent.change(screen.getByPlaceholderText('Enter your email'), {
      target: { value: 'test@test.com' }
    })
    fireEvent.change(screen.getByPlaceholderText('Enter your password'), {
      target: { value: 'password123' }
    })
    fireEvent.click(screen.getByRole('button', { name: /continue/i }))

    await waitFor(() => {
      expect(localStorage.getItem('token')).toBe('fake-jwt-token')
      expect(onSuccess).toHaveBeenCalledWith(
        expect.objectContaining({ email: 'test@test.com' })
      )
    })
  })
})