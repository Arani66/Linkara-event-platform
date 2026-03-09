import React, { useState } from 'react'
import logo from '../assets/new_linkara_logo.png'

type User = { id: number; email: string }
type AuthResponse = { user: User; token: string; error?: string }

interface SignUpProps {
  onSuccess?: (user: User) => void
}

export default function SignUp({ onSuccess }: SignUpProps) {
  const [fullName, setFullName] = useState('')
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
        body: JSON.stringify({ email, password, full_name: fullName })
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
    <div className="flex items-start sm:items-center justify-center min-h-screen p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="auth-card my-4 sm:my-8 md:my-12 w-full">
        <div className="flex justify-center mb-4">
          <img src={logo} alt="Linkara Logo" className="h-5 sm:h-6 w-auto" />
        </div>
        <div className="auth-header">
          <h2 className="text-xl sm:text-2xl">Create account</h2>
          <div className="auth-sub">Start your free account — no credit card required</div>
        </div>

        <form onSubmit={submit}>
          <div className="form-row">
            <label>Full Name</label>
            <input value={fullName} onChange={e => setFullName(e.target.value)} type="text" placeholder="eg. John Smith" required />
          </div>
          <div className="form-row">
            <label>Email</label>
            <input value={email} onChange={e => setEmail(e.target.value)} type="email" required />
          </div>
          <div className="form-row">
            <label>Password</label>
            <input value={password} onChange={e => setPassword(e.target.value)} type="password" required />
          </div>

          <div className="flex gap-2">
            <button className="btn btn-primary w-full" type="submit" disabled={loading}>{loading ? 'Creating…' : 'Sign Up'}</button>
          </div>

          {error && <div className="error">{error}</div>}
        </form>
      </div>
    </div>
  )
}
