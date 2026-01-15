import React, { useState } from 'react'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Landing from './pages/Landing'
import SignUpFlow from './pages/SignUpFlow'
import AdminDashboard from './pages/AdminDashboard'

type View = 'landing' | 'signin' | 'signup' | 'signupflow' | 'home' | 'admin'
type User = { id: number; email: string; isAdmin?: boolean; role?: string }
type Role = 'user' | 'sponsor' | 'community_admin'

export default function App() {
  const [view, setView] = useState<View>('landing')
  const [user, setUser] = useState<User | null>(null)
  const [selectedRole, setSelectedRole] = useState<Role>('user')

  function onSuccess(u: User) {
    setUser(u)
    // Redirect to admin dashboard if user is admin
    if (u.isAdmin) {
      setView('admin')
    } else {
      setView('home')
    }
  }

  // For auth views, render without the main wrapper
  if (view === 'signin') {
    return <SignIn onSuccess={onSuccess} onNavigateToSignup={() => setView('signupflow')} />
  }

  if (view === 'signupflow') {
    return <SignUpFlow initialRole={selectedRole} onBack={() => setView('landing')} onCreated={(u) => { onSuccess(u); setView('home') }} />
  }

  if (view === 'landing') {
    return <Landing onLogin={() => setView('signin')} onSignup={(role) => { setSelectedRole(role); setView('signupflow'); }} />
  }

  // Admin dashboard needs full-bleed layout without global padding
  if (view === 'admin' && user && user.isAdmin) {
    return (
      <AdminDashboard onLogout={() => {
        localStorage.removeItem('token')
        setUser(null)
        setView('landing')
      }} />
    )
  }

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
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
