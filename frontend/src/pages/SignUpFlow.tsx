import React, { useState } from 'react'
import InterestCard from '../components/InterestCard'
import logo from '../assets/new_linkara_logo.png'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

type Role = 'user' | 'sponsor' | 'community_admin'
type User = { id: number; email: string }
type AuthResponse = { success?: boolean; data?: { user: User; token: string }; user?: User; token?: string; error?: string }

type Psychographic = Record<string, string>

type FormState = {
  first_name: string
  email: string
  password: string
  company_name: string
  company_website: string
  vision_mission: string
  club_name: string
  proof_of_community: string
}

const PSYCHO_QUESTIONS = [
  {
    id: 'weekend',
    q: 'A perfect weekend for you involves...',
    options: [
      { id: 'build', label: 'Building a cool new app' },
      { id: 'hike', label: 'Hiking a scenic trail' },
      { id: 'party', label: 'Watching live music' }
    ]
  },
  {
    id: 'meet',
    q: 'You prefer events that are...',
    options: [
      { id: 'small', label: 'Small & focused' },
      { id: 'large', label: 'Large & lively' },
      { id: 'online', label: 'Online & accessible' }
    ]
  },
  {
    id: 'goal',
    q: 'You attend events to...',
    options: [
      { id: 'learn', label: 'Learn new skills' },
      { id: 'network', label: 'Network' },
      { id: 'give', label: 'Volunteer/community give back' }
    ]
  }
]

const INTEREST_CATEGORIES = [
  { id: 'technology', label: 'Technology' },
  { id: 'music', label: 'Music' },
  { id: 'environment', label: 'Environment' },
  { id: 'business', label: 'Business' },
  { id: 'art', label: 'Art' },
  { id: 'sports', label: 'Sports' }
]

const SPONSOR_FIELD_CATEGORIES = [
  { id: 'technology', label: 'Technology' },
  { id: 'finance', label: 'Finance & Banking' },
  { id: 'healthcare', label: 'Healthcare' },
  { id: 'education', label: 'Education' },
  { id: 'retail', label: 'Retail & E‑Commerce' },
  { id: 'manufacturing', label: 'Manufacturing' },
  { id: 'media', label: 'Media & Entertainment' },
  { id: 'real_estate', label: 'Real Estate' },
  { id: 'food', label: 'Food & Beverage' },
  { id: 'sports', label: 'Sports & Fitness' },
  { id: 'telecom', label: 'Telecommunications' },
  { id: 'energy', label: 'Energy & Utilities' },
]

interface SignUpFlowProps {
  onBack: () => void
  onCreated?: (user: User) => void
  initialRole?: Role
}

export default function SignUpFlow({ onBack, onCreated, initialRole = 'user' }: SignUpFlowProps) {
  const [step, setStep] = useState<number>(1)
  const [role, setRole] = useState<Role>(initialRole)
  const [form, setForm] = useState<FormState>({ first_name: '', email: '', password: '', company_name: '', company_website: '', vision_mission: '', club_name: '', proof_of_community: '' })
  const [psychographic, setPsychographic] = useState<Psychographic>({})
  const [interests, setInterests] = useState<string[]>([])
  const [sponsorFields, setSponsorFields] = useState<string[]>([])
  const [proofDocument, setProofDocument] = useState<File | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)

  function updateField<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(prev => ({ ...prev, [key]: value }))
  }

  function toggleInterest(id: string) {
    setInterests(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  function toggleSponsorField(id: string) {
    setSponsorFields(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]))
  }

  function proceedFromAccountCreation() {
    // For user roles, show psychographic questions (step 2 -> 3 interests)
    // For sponsor roles, show vision/mission (step 2 -> 3 field selection)
    // For community_admin, skip to final submission
    if (role === 'user' || role === 'sponsor') {
      setStep(2)
    } else {
      submitAll()
    }
  }

  const [signupSuccess, setSignupSuccess] = useState(false)

  async function submitAll() {
    setError(null)
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('email', form.email)
      formData.append('password', form.password)
      formData.append('first_name', form.first_name)
      formData.append('role', role)
      if (form.company_name) formData.append('company_name', form.company_name)
      if (form.company_website) formData.append('company_website', form.company_website)
      if (form.vision_mission) formData.append('vision_mission', form.vision_mission)
      if (form.club_name) formData.append('club_name', form.club_name)
      if (form.proof_of_community) formData.append('proof_of_community', form.proof_of_community)
      if (Object.keys(psychographic).length > 0) formData.append('psychographic', JSON.stringify(psychographic))
      // For sponsors, send sponsor fields as interests; for users, send user interests
      const selectedInterests = role === 'sponsor' ? sponsorFields : interests
      if (selectedInterests.length > 0) formData.append('interests', JSON.stringify(selectedInterests))
      if (proofDocument) formData.append('proof_document', proofDocument)

      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        body: formData
      })
      const data = (await res.json()) as AuthResponse
      if (!res.ok) throw new Error(data.error || 'Signup failed')
      if (role === 'sponsor' || role === 'community_admin') {
        setSignupSuccess(true)
      } else {
        const token = data.data?.token ?? data.token ?? ''
        const user = data.data?.user ?? data.user
        localStorage.setItem('token', token)
        onCreated?.(user!)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Signup failed')
    } finally {
      setLoading(false)
    }
  }

  async function signUpWithGoogle() {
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
      setError(err instanceof Error ? err.message : 'Google sign up failed')
    }
  }

  // Show success message for sponsors/community admins pending approval
  if (signupSuccess) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', width: '100vw', padding: '32px', textAlign: 'center', background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)', position: 'fixed', top: 0, left: 0, zIndex: 1000 }}>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', borderRadius: '50%', width: 80, height: 80, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
            <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <h2 style={{ color: '#fff', fontSize: '1.8rem', fontWeight: 700, marginBottom: 12 }}>Sign Up Request Submitted!</h2>
          <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1.05rem', maxWidth: 450, lineHeight: 1.6, marginBottom: 8 }}>
            Your sign up request has been sent to the administrator for review. You will receive a response to your email within <strong>3 working days</strong>.
          </p>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.9rem', maxWidth: 400, marginBottom: 28 }}>
            Once approved, you can sign in with the credentials you provided.
          </p>
          <button
            onClick={onBack}
            style={{ padding: '12px 32px', borderRadius: 8, border: 'none', background: '#667eea', color: '#fff', fontWeight: 600, fontSize: '1rem', cursor: 'pointer' }}
          >
            Back to Sign In
          </button>
      </div>
    )
  }

  // Step 1: Role Selection + Account Creation (Split Layout)
  if (step === 1) {
    const getRoleLabel = (r: Role) => {
      if (r === 'user') return 'User'
      if (r === 'sponsor') return 'Sponsor'
      return 'Club/Society'
    }

    const getRoleDescription = (r: Role) => {
      if (r === 'user') return 'Big thinking and Volunteering'
      if (r === 'sponsor') return 'Sponsoring events'
      return 'Creating communities'
    }

    return (
      <div className="auth-container">
        <div className="auth-split-left" style={{ position: 'relative' }}>
          <img src={logo} alt="Linkara Logo" className="signin-logo-corner" />
          <div style={{ padding: '32px 28px', display: 'flex', flexDirection: 'column', gap: '18px', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
            <h2 style={{ color: '#fff', fontSize: '1.6rem', margin: 0, fontWeight: 600, letterSpacing: '-0.02em' }}>Choose your role</h2>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', width: '100%' }}>
              <div 
                onClick={() => setRole('user')} 
                className={`role-option ${role === 'user' ? 'role-option-active' : ''}`}
              >
                <div className="role-option-icon role-icon-user-svg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                    <circle cx="12" cy="7" r="4" />
                  </svg>
                </div>
                <div>
                  <div className="role-option-title">User</div>
                  <div className="role-option-desc">Big thinking and Volunteering</div>
                </div>
              </div>

              <div 
                onClick={() => setRole('community_admin')} 
                className={`role-option ${role === 'community_admin' ? 'role-option-active' : ''}`}
              >
                <div className="role-option-icon role-icon-club-svg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                </div>
                <div>
                  <div className="role-option-title">Club/Society</div>
                  <div className="role-option-desc">Creating communities</div>
                </div>
              </div>

              <div 
                onClick={() => setRole('sponsor')} 
                className={`role-option ${role === 'sponsor' ? 'role-option-active' : ''}`}
              >
                <div className="role-option-icon role-icon-sponsor-svg">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="7.5 4.21 12 6.81 16.5 4.21" />
                    <polyline points="7.5 19.79 7.5 14.6 3 12" />
                    <polyline points="21 12 16.5 14.6 16.5 19.79" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </div>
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
            <h2 style={{ fontSize: '1.5rem', marginBottom: '24px', color: '#0f172a' }}>Sign up as {getRoleLabel(role)}</h2>

            <form onSubmit={e => { e.preventDefault(); proceedFromAccountCreation() }}>
              {role === 'user' && (
                <div className="form-row">
                  <label>Full Name</label>
                  <input 
                    value={form.first_name} 
                    onChange={e => updateField('first_name', e.target.value)} 
                    type="text" 
                    placeholder="eg. John Smith" 
                    required 
                  />
                </div>
              )}
              <div className="form-row">
                <label>Email address</label>
                <input 
                  value={form.email} 
                  onChange={e => updateField('email', e.target.value)} 
                  type="email" 
                  placeholder="eg. johnstate@gmail.com" 
                  required 
                />
              </div>
              <div className="form-row">
                <label>Password</label>
                <input 
                  value={form.password} 
                  onChange={e => updateField('password', e.target.value)} 
                  type="password" 
                  placeholder="enter your password" 
                  required 
                />
              </div>

              {role === 'sponsor' && (
                <>
                  <div className="form-row">
                    <label>Company Name</label>
                    <input
                      type="text"
                      value={form.company_name}
                      onChange={e => updateField('company_name', e.target.value)}
                      placeholder="Enter company name"
                    />
                  </div>
                  <div className="form-row">
                    <label>Company Website</label>
                    <input
                      type="url"
                      value={form.company_website}
                      onChange={e => updateField('company_website', e.target.value)}
                      placeholder="https://www.example.com"
                    />
                  </div>
                  <div className="form-row">
                    <label>Proof Document (PDF)</label>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={e => setProofDocument(e.target.files?.[0] || null)}
                      style={{ padding: '8px 0' }}
                    />
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Upload a document verifying your company (e.g. business registration)</span>
                  </div>
                </>
              )}
              {role === 'community_admin' && (
                <>
                  <div className="form-row">
                    <label>Club/Society Name</label>
                    <input
                      type="text"
                      value={form.club_name}
                      onChange={e => updateField('club_name', e.target.value)}
                      placeholder="Enter club name"
                    />
                  </div>
                  <div className="form-row">
                    <label>Proof of Community</label>
                    <textarea 
                      value={form.proof_of_community} 
                      onChange={e => updateField('proof_of_community', e.target.value)} 
                      placeholder="Website or social media link"
                      style={{ minHeight: '80px', resize: 'vertical' }}
                    />
                  </div>
                  <div className="form-row">
                    <label>Proof Document (PDF)</label>
                    <input
                      type="file"
                      accept="application/pdf"
                      onChange={e => setProofDocument(e.target.files?.[0] || null)}
                      style={{ padding: '8px 0' }}
                    />
                    <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Upload a document verifying your club/society (e.g. registration letter)</span>
                  </div>
                </>
              )}

              <button className="btn-signup" type="submit">Sign up</button>

              {error && <div className="error" style={{ marginTop: '12px' }}>{error}</div>}

              <div style={{ textAlign: 'center', margin: '20px 0', color: '#94a3b8', fontSize: '0.9rem' }}>OR</div>

              <button type="button" className="btn-google" onClick={signUpWithGoogle} disabled={googleLoading}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z" fill="#4285F4"/>
                  <path d="M9.003 18c2.43 0 4.467-.806 5.956-2.18L12.05 13.56c-.806.54-1.836.86-3.047.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332C2.438 15.983 5.482 18 9.003 18z" fill="#34A853"/>
                  <path d="M3.964 10.71c-.18-.54-.282-1.117-.282-1.71s.102-1.17.282-1.71V4.958H.957C.347 6.173 0 7.548 0 9s.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
                  <path d="M9.003 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.464.891 11.426 0 9.003 0 5.482 0 2.438 2.017.957 4.958L3.964 7.29c.708-2.127 2.692-3.71 5.036-3.71z" fill="#EA4335"/>
                </svg>
                {googleLoading ? 'Redirecting to Google...' : 'Sign up with Google'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '0.9rem', color: '#64748b' }}>
                Already have an account? <a href="#" onClick={(e) => { e.preventDefault(); onBack(); }} style={{ color: '#10b981', textDecoration: 'none', fontWeight: 600 }}>Log in</a>
              </div>
            </form>
          </div>
        </div>
      </div>
    )
  }

  // Step 2: For users -> Psychographic Questions | For sponsors -> Vision & Mission
  if (step === 2) {
    if (role === 'sponsor') {
      return (
        <div className="auth-container">
          <div className="auth-split-left">
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', alignItems: 'center' }}>
              <img src={logo} alt="Linkara Logo" style={{ height: '60px', width: 'auto', marginBottom: '20px' }} />
              <h1 style={{ color: '#fff', fontSize: '1.8rem', margin: 0, textAlign: 'center', padding: '0 20px' }}>Tell us about your company</h1>
            </div>
          </div>
          <div className="auth-split-right">
            <div className="auth-form-container">
              <button className="btn-back" onClick={() => setStep(1)}>← Back</button>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#0f172a' }}>Vision & Mission</h2>
              <p style={{ color: '#64748b', marginBottom: '24px', fontSize: '0.9rem' }}>Share your company's vision and mission so we can match you with the right communities</p>

              <div className="form-row">
                <label>Company Vision & Mission</label>
                <textarea
                  value={form.vision_mission}
                  onChange={e => updateField('vision_mission', e.target.value)}
                  placeholder="Describe your company's vision and mission statement..."
                  style={{ minHeight: '160px', resize: 'vertical', width: '100%', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', fontSize: '0.95rem' }}
                />
              </div>

              <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
                <button className="btn-skip" onClick={() => { updateField('vision_mission', ''); setStep(3) }}>Skip</button>
                <button className="btn-continue" onClick={() => setStep(3)} style={{ flex: 1 }}>Continue</button>
              </div>
            </div>
          </div>
        </div>
      )
    }

    // User psychographic questions
    return (
      <div className="auth-container">
        <div className="auth-split-left">
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', alignItems: 'center' }}>
            <img src={logo} alt="Linkara Logo" style={{ height: '60px', width: 'auto', marginBottom: '20px' }} />
            <h1 style={{ color: '#fff', fontSize: '1.8rem', margin: 0, textAlign: 'center', padding: '0 20px' }}>Tell us about yourself</h1>
          </div>
        </div>
        <div className="auth-split-right">
          <div className="auth-form-container">
            <button className="btn-back" onClick={() => setStep(1)}>← Back</button>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#0f172a' }}>Your Preferences</h2>
            <p style={{ color: '#64748b', marginBottom: '24px', fontSize: '0.9rem' }}>This helps us recommend better content for you</p>

            <div style={{ display: 'grid', gap: 16 }}>
              {PSYCHO_QUESTIONS.map(q => (
                <div key={q.id} style={{ border: '1px solid #e2e8f0', padding: 14, borderRadius: 8, background: '#f9fafb' }}>
                  <div style={{ fontWeight: 600, marginBottom: 10, color: '#0f172a' }}>{q.q}</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {q.options.map(o => (
                      <button
                        key={o.id}
                        type="button"
                        className={psychographic[q.id] === o.id ? 'option-btn-selected' : 'option-btn'}
                        onClick={() => setPsychographic(prev => ({ ...prev, [q.id]: o.id }))}
                      >
                        {o.label}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
              <button className="btn-skip" onClick={() => { setPsychographic({}); setStep(3) }}>Skip</button>
              <button className="btn-continue" onClick={() => setStep(3)} style={{ flex: 1 }}>Continue</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Step 3: For users -> Interest Selection | For sponsors -> Industry Field Selection
  if (step === 3) {
    if (role === 'sponsor') {
      return (
        <div className="auth-container">
          <div className="auth-split-left">
            <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', alignItems: 'center' }}>
              <img src={logo} alt="Linkara Logo" style={{ height: '60px', width: 'auto', marginBottom: '20px' }} />
              <h1 style={{ color: '#fff', fontSize: '1.8rem', margin: 0, textAlign: 'center', padding: '0 20px' }}>Select Your Fields</h1>
            </div>
          </div>
          <div className="auth-split-right">
            <div className="auth-form-container">
              <button className="btn-back" onClick={() => setStep(2)}>← Back</button>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#0f172a' }}>Industry Fields</h2>
              <p style={{ color: '#64748b', marginBottom: '24px', fontSize: '0.9rem' }}>Choose the fields your company operates in</p>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14 }}>
                {SPONSOR_FIELD_CATEGORIES.map(c => (
                  <InterestCard key={c.id} label={c.label} selected={sponsorFields.includes(c.id)} onClick={() => toggleSponsorField(c.id)} />
                ))}
              </div>

              {error && <div className="error" style={{ marginTop: 16 }}>{error}</div>}

              <button className="btn-continue" onClick={submitAll} disabled={loading} style={{ marginTop: 24 }}>
                {loading ? 'Creating Account…' : 'Create Account'}
              </button>
            </div>
          </div>
        </div>
      )
    }

    // User interest selection
    return (
      <div className="auth-container">
        <div className="auth-split-left">
          <div style={{ display: 'flex', flexDirection: 'column', height: '100%', justifyContent: 'center', alignItems: 'center' }}>
            <img src={logo} alt="Linkara Logo" style={{ height: '60px', width: 'auto', marginBottom: '20px' }} />
            <h1 style={{ color: '#fff', fontSize: '1.8rem', margin: 0, textAlign: 'center', padding: '0 20px' }}>Select Your Interests</h1>
          </div>
        </div>
        <div className="auth-split-right">
          <div className="auth-form-container">
            <button className="btn-back" onClick={() => setStep(2)}>← Back</button>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '8px', color: '#0f172a' }}>What interests you?</h2>
            <p style={{ color: '#64748b', marginBottom: '24px', fontSize: '0.9rem' }}>Choose topics you're passionate about</p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14 }}>
              {INTEREST_CATEGORIES.map(c => (
                <InterestCard key={c.id} label={c.label} selected={interests.includes(c.id)} onClick={() => toggleInterest(c.id)} />
              ))}
            </div>

            {error && <div className="error" style={{ marginTop: 16 }}>{error}</div>}

            <button className="btn-continue" onClick={submitAll} disabled={loading} style={{ marginTop: 24 }}>
              {loading ? 'Creating Account…' : 'Create Account'}
            </button>
          </div>
        </div>
      </div>
    )
  }

  return null
}
