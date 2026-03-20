import React, { useState } from 'react'
import logo from '../assets/new_linkara_logo.png'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

type User = { id: number; email: string; isAdmin?: boolean; role?: string; is_approved?: boolean; community_id?: number }

type AuthResponse = { 
  success: boolean;
  data: {
    user: User;
    token: string;
  };
  error?: string;
}

interface SignInProps {
  onSuccess?: (user: User) => void
  onNavigateToSignup?: () => void
}

export default function SignIn({ onSuccess, onNavigateToSignup }: SignInProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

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
      const response = (await res.json()) as AuthResponse
      
      // Check if request failed
      if (!res.ok) {
        throw new Error(response.error || 'Signin failed')
      }
      
      // ✅ FIX: Access nested data structure
      const { user, token } = response.data
      
      // DEBUG: Log user data
      console.log('🔐 User data from login:', user)
      console.log('  - id:', user.id)
      console.log('  - email:', user.email)
      console.log('  - role:', user.role)
      console.log('  - is_approved:', user.is_approved)
      console.log('  - community_id:', user.community_id)
      console.log('  - isAdmin:', user.isAdmin)
      
      // Store token and user in localStorage
      localStorage.setItem('token', token)
      localStorage.setItem('user', JSON.stringify(user))
      
      // Call success callback
      onSuccess?.(user)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signin failed')
    } finally {
      setLoading(false)
    }
  }

  async function signInWithGoogle() {
    setError(null)
    setGoogleLoading(true)

    try {
      if (!isSupabaseConfigured || !supabase) {
        throw new Error('Supabase env is missing. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
      }

      const redirectTo = `${window.location.origin}/auth/callback`
      const authClient = supabase.auth as unknown as {
        signInWithOAuth?: (args: {
          provider: 'google'
          options?: {
            redirectTo?: string
            queryParams?: Record<string, string>
          }
        }) => Promise<{ error: { message: string } | null }>
        signIn?: (args: {
          provider: 'google'
        }, options?: {
          redirectTo?: string
          queryParams?: Record<string, string>
        }) => Promise<{ error: { message: string } | null }>
      }

      const authResult = authClient.signInWithOAuth
        ? await authClient.signInWithOAuth({
            provider: 'google',
            options: {
              redirectTo,
              queryParams: {
                prompt: 'select_account',
              },
            },
          })
        : await authClient.signIn?.(
            { provider: 'google' },
            {
              redirectTo,
              queryParams: {
                prompt: 'select_account',
              },
            }
          )

      const oauthError = authResult?.error ?? null

      if (oauthError) {
        throw new Error(oauthError.message)
      }
    } catch (err) {
      setGoogleLoading(false)
      setError(err instanceof Error ? err.message : 'Google sign in failed')
    }
  }

  return (
    <div className="flex items-start sm:items-center justify-center min-h-screen p-4 sm:p-6 md:p-8 overflow-y-auto">
      <div className="signin-container my-auto">
        <div className="signin-left-panel">
          <img src={logo} alt="Linkara Logo" className="signin-logo-corner" />
          <div className="signin-left-content">
            <h1 className="signin-welcome-title">Welcome back to Linkara</h1>
          </div>
        </div>

        <div className="signin-right-panel">
          <div className="signin-form-wrapper">
            <h2 className="signin-title">Log in</h2>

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

              <div className="text-right mb-6">
                <a href="#" className="text-green-500 text-sm sm:text-base no-underline font-medium hover:text-green-600">Forgot password?</a>
              </div>

              <button className="btn-continue" type="submit" disabled={loading}>
                {loading ? 'Signing in…' : 'Continue'}
              </button>

              {error && <div className="error mt-3 text-red-500 text-sm">{error}</div>}
            </form>

            <div className="text-center my-6 text-gray-400 text-sm sm:text-base">
              Or
            </div>

            <button type="button" className="btn-google" onClick={signInWithGoogle} disabled={googleLoading}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
                <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18L12.05 13.56c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9.003 18z" fill="#34A853"/>
                <path d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.426 0 9.003 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29c.708-2.127 2.692-3.71 5.036-3.71z" fill="#EA4335"/>
              </svg>
              {googleLoading ? 'Redirecting to Google...' : 'Sign in with Google'}
            </button>

            <div className="text-center mt-6 text-sm sm:text-base text-gray-600">
              Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); onNavigateToSignup?.(); }} className="text-green-500 no-underline font-semibold hover:text-green-600">Sign up</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}