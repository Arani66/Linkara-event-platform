import React, { useState } from 'react'
import logo from '../assets/new_linkara_logo.png'

type User = { id: number; email: string }
type Role = 'user' | 'clubmember' | 'sponsor'

type AuthResponse = { user: User; token: string; error?: string }

interface SignInProps {
  onSuccess?: (user: User) => void
  onNavigateToSignup?: () => void
}

export default function SignIn({ onSuccess, onNavigateToSignup }: SignInProps) {
  const [role, setRole] = useState<Role>('user')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const res = await fetch('/api/auth/signin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      })
      const data = (await res.json()) as AuthResponse
      if (!res.ok) throw new Error(data.error || 'Signin failed')
      localStorage.setItem('token', data.token)
      onSuccess?.(data.user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signin failed')
    } finally {
      setLoading(false)
    }
  }

  const getRoleLabel = () => {
    if (role === 'user') return 'User'
    if (role === 'sponsor') return 'Sponsor'
    return 'Club/Society'
  }

  return (
    <div className="auth-container">
      <div className="auth-split-left">
        <div style={{ padding: '40px 30px' }}>
          <div style={{ marginBottom: '40px' }}>
            <img src={logo} alt="Linkara Logo" style={{ height: '50px', width: 'auto' }} />
          </div>
          <h2 style={{ color: '#fff', fontSize: '1.6rem', marginBottom: '30px', fontWeight: 600, letterSpacing: '-0.02em' }}>Choose your role</h2>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div 
              onClick={() => setRole('user')} 
              className={`role-option ${role === 'user' ? 'role-option-active' : ''}`}
            >
              <div className="role-option-icon">👤</div>
              <div>
                <div className="role-option-title">User</div>
                <div className="role-option-desc">Big thinking and Volunteering</div>
              </div>
            </div>

            <div 
              onClick={() => setRole('clubmember')} 
              className={`role-option ${role === 'clubmember' ? 'role-option-active' : ''}`}
            >
              <div className="role-option-icon">🏢</div>
              <div>
                <div className="role-option-title">Club/Society</div>
                <div className="role-option-desc">Creating communities</div>
              </div>
            </div>

            <div 
              onClick={() => setRole('sponsor')} 
              className={`role-option ${role === 'sponsor' ? 'role-option-active' : ''}`}
            >
              <div className="role-option-icon">🤝</div>
              <div>
                <div className="role-option-title">Sponsor</div>
                <div className="role-option-desc">Sponsoring events</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-split-right">
        <div className="auth-form-container">
          <h2 style={{ fontSize: '1.8rem', marginBottom: '8px', color: '#0f172a', fontWeight: 700 }}>Sign in as {getRoleLabel()}</h2>
          <p style={{ color: '#64748b', marginBottom: '28px', fontSize: '0.95rem' }}>Enter your credentials to continue</p>

          <form onSubmit={submit}>
            <div className="form-row">
              <label>Email or Username</label>
              <input 
                value={email} 
                onChange={e => setEmail(e.target.value)} 
                type="text" 
                required 
                placeholder="Enter your email"
              />
            </div>

            <div className="form-row">
              <label>Password</label>
              <input 
                value={password} 
                onChange={e => setPassword(e.target.value)} 
                type="password" 
                required 
                placeholder="Enter your password"
              />
            </div>

            <div style={{ textAlign: 'right', marginBottom: '24px' }}>
              <a href="#" style={{ color: '#10b981', fontSize: '0.9rem', textDecoration: 'none', fontWeight: 500 }}>Forgot password?</a>
            </div>

            <button className="btn-continue" type="submit" disabled={loading}>
              {loading ? 'Signing in…' : 'Continue'}
            </button>

            {error && <div className="error" style={{ marginTop: '12px' }}>{error}</div>}
          </form>

          <div style={{ textAlign: 'center', margin: '24px 0', color: '#94a3b8', fontSize: '0.9rem' }}>
            Or continue with
          </div>

          <button type="button" className="btn-google">
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
              <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18L12.05 13.56c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9.003 18z" fill="#34A853"/>
              <path d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
              <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.426 0 9.003 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29c.708-2.127 2.692-3.71 5.036-3.71z" fill="#EA4335"/>
            </svg>
            Sign in with Google
          </button>

          <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.95rem', color: '#64748b' }}>
            Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); onNavigateToSignup?.(); }} style={{ color: '#10b981', textDecoration: 'none', fontWeight: 600 }}>Sign up</a>
          </div>
        </div>
      </div>
    </div>
  )
}
