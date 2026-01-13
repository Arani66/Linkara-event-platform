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

  // For auth views, render without the main wrapper
  if (view === 'signin') {
    return <SignIn onSuccess={onSuccess} onNavigateToSignup={() => setView('signupflow')} />
  }

  if (view === 'signupflow') {
    return <SignUpFlow onBack={() => setView('landing')} onCreated={(u) => { onSuccess(u); setView('home') }} />
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
      <h1 className="brand-gradient">Linkara</h1>
      {!user && view === 'landing' && <Landing onLogin={() => setView('signin')} onSignup={() => setView('signupflow')} />}

      {view === 'signup' && !user && <SignUp onSuccess={onSuccess} />}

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
