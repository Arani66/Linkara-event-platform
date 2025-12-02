import React, { useState } from 'react'
import InterestCard from '../components/InterestCard'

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
  { id: 'technology', label: 'Technology', img: '' },
  { id: 'music', label: 'Music', img: '' },
  { id: 'environment', label: 'Environment', img: '' },
  { id: 'business', label: 'Business', img: '' },
  { id: 'art', label: 'Art', img: '' },
  { id: 'sports', label: 'Sports', img: '' }
]

export default function SignUpFlow({ onBack, onCreated }) {
  const [step, setStep] = useState(1)
  const [role, setRole] = useState(null)
  const [form, setForm] = useState({ first_name: '', email: '', password: '', company_name: '', club_name: '', proof_of_community: '' })
  const [psychographic, setPsychographic] = useState({})
  const [interests, setInterests] = useState([])
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  function updateField(k, v) { setForm(prev => ({ ...prev, [k]: v })) }

  function toggleInterest(id) {
    setInterests(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  }

  async function submitAll() {
    setError(null)
    setLoading(true)
    try {
      const payload = {
        email: form.email,
        password: form.password,
        first_name: form.first_name,
        role,
        company_name: form.company_name || null,
        club_name: form.club_name || null,
        proof_of_community: form.proof_of_community || null,
        psychographic,
        interests
      }
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Signup failed')
      localStorage.setItem('token', data.token)
      onCreated && onCreated(data.user)
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-card">
      {step === 1 && (
        <div>
          <div className="auth-header"><h2>Join As a...</h2></div>
          <div style={{ display: 'flex', gap: 10, flexDirection: 'column' }}>
            <button className="btn btn-ghost" onClick={() => { setRole('user'); setStep(2) }}>User</button>
            <button className="btn btn-ghost" onClick={() => { setRole('sponsor'); setStep(2) }}>Sponsor</button>
            <button className="btn btn-ghost" onClick={() => { setRole('community_admin'); setStep(2) }}>Community Admin</button>
          </div>
          <div style={{ marginTop: 12 }}>
            <button className="btn" onClick={onBack}>Back</button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <div className="auth-header"><h2>Create Your Account</h2></div>
          <form onSubmit={e => { e.preventDefault(); setStep(3) }}>
            <div className="form-row"><label>First Name</label><input value={form.first_name} onChange={e => updateField('first_name', e.target.value)} required /></div>
            <div className="form-row"><label>Email</label><input value={form.email} onChange={e => updateField('email', e.target.value)} type="email" required /></div>
            <div className="form-row"><label>Password</label><input value={form.password} onChange={e => updateField('password', e.target.value)} type="password" required /></div>
            {role === 'sponsor' && <div className="form-row"><label>Company Name</label><input value={form.company_name} onChange={e => updateField('company_name', e.target.value)} /></div>}
            {role === 'community_admin' && (
              <>
                <div className="form-row"><label>Club/Society Name</label><input value={form.club_name} onChange={e => updateField('club_name', e.target.value)} /></div>
                <div className="form-row"><label>Proof of Community (website or social link)</label><textarea value={form.proof_of_community} onChange={e => updateField('proof_of_community', e.target.value)} /></div>
              </>
            )}

            <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
              <button className="btn" type="button" onClick={() => setStep(1)}>Back</button>
              <button className="btn btn-primary" type="submit">Continue</button>
            </div>
          </form>
        </div>
      )}

      {step === 3 && (
        <div>
          <div className="auth-header"><h2>Tell us about yourself...</h2><div className="auth-sub">This helps us recommend better content for you. (Optional)</div></div>
          <div style={{ display: 'grid', gap: 10 }}>
            {PSYCHO_QUESTIONS.map(q => (
              <div key={q.id} style={{ border: '1px solid #eef2ff', padding: 10, borderRadius: 8 }}>
                <div style={{ fontWeight: 600 }}>{q.q}</div>
                <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                  {q.options.map(o => (
                    <button key={o.id} type="button" className={`btn ${psychographic[q.id] === o.id ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setPsychographic(prev => ({ ...prev, [q.id]: o.id }))}>{o.label}</button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="btn" onClick={() => setStep(2)}>Back</button>
            <button className="btn" onClick={() => { setPsychographic({}); setStep(4) }}>Skip</button>
            <button className="btn btn-primary" onClick={() => setStep(4)}>Continue</button>
          </div>
        </div>
      )}

      {step === 4 && (
        <div>
          <div className="auth-header"><h2>Select Your Interests</h2><div className="auth-sub">Choose what you're passionate about.</div></div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 14 }}>
            {INTEREST_CATEGORIES.map(c => (
              <InterestCard key={c.id} label={c.label} selected={interests.includes(c.id)} onClick={() => toggleInterest(c.id)} />
            ))}
          </div>

          {error && <div className="error">{error}</div>}

          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="btn" onClick={() => setStep(3)}>Back</button>
            <button className="btn btn-primary" onClick={submitAll} disabled={loading}>{loading ? 'Creating…' : 'Create Account'}</button>
          </div>
        </div>
      )}
    </div>
  )
}
