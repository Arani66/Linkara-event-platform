import React, { useState } from 'react'
import logo from '../assets/new_linkara_logo.png'

type User = { id: number; email: string }
type AuthResponse = { user: User; token: string; error?: string }

interface SignUpProps {
  onSuccess?: (user: User) => void
}

export default function SignUp({ onSuccess }: SignUpProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = (await res.json()) as AuthResponse
      if (!res.ok) throw new Error(data.error || 'Signup failed')
      localStorage.setItem('token', data.token)
      onSuccess?.(data.user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-card" style={{  marginTop: '48px' }}>
      <div style={{  justifyContent: 'center', marginBottom: '0px' }}>
        <img src={logo} alt="Linkara Logo" style={{ height: '20px', width: 'auto' }} />
      </div>
      <div className="auth-header" >
        <h2>Create account</h2>
        <div className="auth-sub">Start your free account — no credit card required</div>
      </div>

      <form onSubmit={submit}>
        <div className="form-row">
          <label>Email</label>
          <input value={email} onChange={e => setEmail(e.target.value)} type="email" required />
        </div>
        <div className="form-row">
          <label>Password</label>
          <input value={password} onChange={e => setPassword(e.target.value)} type="password" required />
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-primary" type="submit" disabled={loading}>{loading ? 'Creating…' : 'Sign Up'}</button>
        </div>

        {error && <div className="error">{error}</div>}
      </form>
    </div>
  )
}
