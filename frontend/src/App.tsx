import React, { useState, useEffect, createContext, useContext } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'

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

/* ---------------------- Types ---------------------- */
type User = { id: number; email: string; isAdmin?: boolean; role?: string }

type ThemeContextType = {
  isDarkMode: boolean
  toggleTheme: () => void
}

/* -------------------- Theme Context -------------------- */
export const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export function useTheme() {
  const context = useContext(ThemeContext)
  if (!context) throw new Error('useTheme must be used within ThemeProvider')
  return context
}

/* ---------------------- App ---------------------- */
export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [selectedRole, setSelectedRole] = useState<string>('user')
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme')
    if (saved) return saved === 'dark'
    return window.matchMedia('(prefers-color-scheme: dark)').matches
  })

  useEffect(() => {
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light')
    document.documentElement.classList.toggle('dark', isDarkMode)
  }, [isDarkMode])

  const toggleTheme = () => setIsDarkMode(prev => !prev)

  /* ------------------- Auth Success ------------------- */
  const onSuccess = (u: User) => {
    setUser(u)
  }

  const onLogout = () => {
    localStorage.removeItem('token')
    setUser(null)
  }

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <Routes>
        {/* ---------- Public Routes ---------- */}
        <Route path="/" element={<Landing onLogin={() => {}} onSignup={(role) => setSelectedRole(role)} />} />
        <Route path="/signin" element={<SignIn onSuccess={onSuccess} />} />
        <Route path="/signup" element={<SignUp onSuccess={onSuccess} />} />
        <Route path="/signupflow" element={<SignUpFlow initialRole={selectedRole} onBack={() => {}} onCreated={onSuccess} />} />

        {/* ---------- Protected Routes ---------- */}
        <Route
          path="/admin"
          element={user?.isAdmin ? <AdminDashboard onLogout={onLogout} /> : <Navigate to="/signin" />}
        />
        <Route
          path="/communities"
          element={ <CommunityAdminDashboard /> }
        />
        <Route
          path="/communities2"
          element={ <CommunityAdminDashboard2 /> }
        />
        <Route
          path="/admin-events"
          element={ <CommunityAdminEventsPage /> }
        />
        <Route 
          path = "/footer"
          element = {<Footer role= "communityadmin"/>}
        />  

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

        {/* ---------- Fallback Route ---------- */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </ThemeContext.Provider>
  )
}
