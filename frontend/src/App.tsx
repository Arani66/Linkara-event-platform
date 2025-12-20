import React, { useState } from 'react'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Landing from './pages/Landing'
import SignUpFlow from './pages/SignUpFlow'

type View = 'landing' | 'signin' | 'signup' | 'signupflow' | 'home'
type User = { id: number; email: string }

export default function App() {
  const [view, setView] = useState<View>('landing')
  const [user, setUser] = useState<User | null>(null)

  function onSuccess(u: User) {
    setUser(u)
    setView('home')
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
      <h1 className="brand-gradient">Linkara</h1>
      {!user && view === 'landing' && <Landing onLogin={() => setView('signin')} onSignup={() => setView('signupflow')} />}

      {view === 'signin' && !user && (
        <div>
          <button className="btn" onClick={() => setView('landing')}>Back</button>
          <SignIn onSuccess={onSuccess} />
          <div style={{ marginTop: 8 }} className="small">Don't have an account? <button className="btn btn-ghost" onClick={() => setView('signupflow')}>Sign up</button></div>
        </div>
      )}

      {view === 'signup' && !user && <SignUp onSuccess={onSuccess} />}
      {view === 'signupflow' && !user && <SignUpFlow onBack={() => setView('landing')} onCreated={(u) => { onSuccess(u); setView('home') }} />}

      {view === 'home' && user && (
        <div>
          <h2>Welcome</h2>
          <p>Signed in as <strong>{user.email}</strong></p>
          <button onClick={() => { localStorage.removeItem('token'); setUser(null); setView('signin') }}>Sign Out</button>
        </div>
      )}
    </main>
  )
}
