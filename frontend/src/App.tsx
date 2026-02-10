import React, { useState, useEffect, createContext, useContext } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"; // ✅ ADDED
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Landing from "./pages/Landing";
import SignUpFlow from "./pages/SignUpFlow";
import AdminDashboard from "./pages/AdminDashboard";
import CommunityAdminHomePage from "./pages/community/CommunityAdminHomePage";
import CommunityAdminProposalRepository from "./pages/community/CommunityAdminProposalRepository"; // ✅ Ensure this is imported
import CommunityAdminDashboard2 from "./pages/CommunityAdminDashboard2";
import CommunityAdminEventsPage from "./pages/CommunityAdminEventsPage";
import Footer from "./components/Footer";
import SponsorDashboard from "./pages/SponsorDashboard";
import SponsorProposalRepository from "./pages/sponsor/SponsorProposalRepository"; // ✅ Ensure this is imported
import UserDashboardCommunities1 from "./pages/UserDashboardCommunities1";
// import UserDashboardCommunities2 from './pages/UserDashboardCommunities2'

type View =
  | "landing"
  | "signin"
  | "signup"
  | "signupflow"
  | "home"
  | "admin"
  | "community_admin"
  | "pending";

type User = {
  id: number;
  email: string;
  isAdmin?: boolean;
  role?: string;
  is_approved?: boolean;
  community_id?: number | null;
};

type Role = "user" | "sponsor" | "community_admin";

// Theme Context
type ThemeContextType = {
  isDarkMode: boolean;
  toggleTheme: () => void;
};

export const ThemeContext = createContext<ThemeContextType | undefined>(
  undefined,
);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}

export default function App() {
  const [view, setView] = useState<View>("landing");
  const [user, setUser] = useState<User | null>(null);
  const [selectedRole, setSelectedRole] = useState<Role>("user");
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  useEffect(() => {
    localStorage.setItem("theme", isDarkMode ? "dark" : "light");
    const htmlElement = document.documentElement;
    if (isDarkMode) {
      htmlElement.classList.add("dark");
    } else {
      htmlElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const toggleTheme = () => {
    setIsDarkMode((prev) => !prev);
  };

  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
    window.location.href = "/"; // ✅ Reset to landing on logout
  }

  function onSuccess(u: User) {
    setUser(u);
    localStorage.setItem('user', JSON.stringify(u)); // Keep sync

    // Platform admin → admin dashboard
    if (u.isAdmin) {
      window.location.href = "/admin";
      return;
    }

    // Approved community_admin with a community → community admin home
    if (u.role === "community_admin" && u.is_approved && u.community_id) {
      window.location.href = "/communityadmin/home";
      return;
    }

    // Approved sponsor → sponsor home
    if (u.role === "sponsor" && u.is_approved) {
      window.location.href = "/sponsor/home";
      return;
    }

    // Pending approval (sponsor or community_admin not yet approved)
    if (!u.is_approved && (u.role === "sponsor" || u.role === "community_admin")) {
      setView("pending");
      return;
    }

    setView("home");
  }

  // ============================================================
  // ROUTING RENDER LOGIC
  // ============================================================

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      
        <Routes>
          {/* LANDING & AUTH */}
          <Route path="/" element={
            view === "signin" ? (
              <SignIn onSuccess={onSuccess} onNavigateToSignup={() => setView("signupflow")} />
            ) : view === "signupflow" ? (
              <SignUpFlow initialRole={selectedRole} onBack={() => setView("landing")} onCreated={onSuccess} />
            ) : view === "pending" ? (
              <div className={`min-h-screen flex items-center justify-center ${isDarkMode ? "bg-gray-900" : "bg-gray-100"}`}>
                <div className={`max-w-md w-full mx-4 p-8 rounded-xl shadow-lg text-center ${isDarkMode ? "bg-gray-800" : "bg-white"}`}>
                  <div className="text-5xl mb-4">⏳</div>
                  <h2 className={`text-xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>Approval Pending</h2>
                  <p className={`text-sm mb-6 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>Your account is waiting for platform admin approval.</p>
                  <button onClick={handleLogout} className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 transition">Sign Out</button>
                </div>
              </div>
            ) : (
              <Landing onLogin={() => setView("signin")} onSignup={(role) => { setSelectedRole(role); setView("signupflow"); }} />
            )
          } />

          {/* COMMUNITY ADMIN ROUTES */}
          <Route path="/communityadmin/home" element={<CommunityAdminHomePage />} />
          <Route path="/communityadmin/home/create-post" element={<CommunityAdminHomePage />} />
          <Route path="/communityadmin/home/create-event" element={<CommunityAdminHomePage />} />
          <Route path="/communityadmin/proposal" element={<CommunityAdminProposalRepository />} />
          <Route path="/communityadmin/proposal/create-proposal" element={<CommunityAdminProposalRepository />} />

          {/* SPONSOR ROUTES */}
          <Route path="/sponsor/home" element={<SponsorDashboard />} />
          <Route path="/sponsor/proposals" element={<SponsorProposalRepository />} />

          {/* PLATFORM ADMIN */}
          <Route path="/admin" element={<AdminDashboard onLogout={handleLogout} />} />

          {/* FALLBACK HOME */}
          <Route path="/home" element={
            user ? (
              <div style={{ padding: "2rem" }}>
                <h2>Welcome</h2>
                <p>Signed in as <strong>{user.email}</strong> — Role: {user.role || "volunteer"}</p>
                <button onClick={handleLogout}>Sign Out</button>
              </div>
            ) : <Navigate to="/" />
          } />
        </Routes>
          
    </ThemeContext.Provider>
  );
}