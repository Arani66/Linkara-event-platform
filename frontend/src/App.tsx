import React, { useState, useEffect, createContext, useContext } from 'react'
import SignIn from './pages/SignIn'
import SignUp from './pages/SignUp'
import Landing from './pages/Landing'
import SignUpFlow from './pages/SignUpFlow'
import AdminDashboard from './pages/AdminDashboard'
import CommunityAdminDashboard from './pages/CommunityAdminDashboard'
import CommunityAdminDashboard2 from './pages/CommunityAdminDashboard2'
import CommunityAdminEventsPage from './pages/CommunityAdminEventsPage'
import Footer from './components/Footer'
import SponsorDashboard from './pages/SponsorDashboard'
import UserDashboardCommunities1 from './pages/UserDashboardCommunities1'
// import UserDashboardCommunities2 from './pages/UserDashboardCommunities2'

type View = 'landing' | 'signin' | 'signup' | 'signupflow' | 'home' | 'admin'
type User = { id: number; email: string; isAdmin?: boolean; role?: string }
type Role = 'user' | 'sponsor' | 'community_admin'

// Theme Context
type ThemeContextType = {
  isDarkMode: boolean
  toggleTheme: () => void
}

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error('useTheme must be used within ThemeProvider')
  }
  return context
}

export default function App() {
  const [view, setView] = useState<View>('landing')
  const [user, setUser] = useState<User | null>(null)
  const [selectedRole, setSelectedRole] = useState<Role>('user')
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light')
    const htmlElement = document.documentElement
    if (isDarkMode) {
      htmlElement.classList.add('dark')
    } else {
      htmlElement.classList.remove('dark')
    }
  }, [isDarkMode])

  const toggleTheme = () => {
    setIsDarkMode(prev => !prev)
  }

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
      <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
        <AdminDashboard onLogout={() => {
          localStorage.removeItem('token')
          setUser(null)
          setView('landing')
        }} />
      </ThemeContext.Provider>
    )
  }

        <Route
          path="/sponsor"
          element={<SponsorDashboard />}
        /> 
        <Route
          path = "/usercommunities1"
          element = {<UserDashboardCommunities1/>}
        /> 
        {/* <Route
          path ="/usercommunities2"
          element= {<UserDashboardCommunities2/>} 
        /> */}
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
