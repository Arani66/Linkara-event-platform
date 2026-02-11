import React, { useState, useEffect, createContext, useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Landing from "./pages/Landing";
import SignUpFlow from "./pages/SignUpFlow";
import AdminDashboard from "./pages/mainAdmin/AdminDashboard";
import CommunityAdminHomePage from "./pages/community/CommunityAdminHomePage";
import CommunityAdminProposalRepository from "./pages/community/CommunityAdminProposalRepository";
import SponsorDashboard from "./pages/SponsorDashboard";
import SponsorProposalRepository from "./pages/sponsor/SponsorProposalRepository";
import UserDashboardCommunities1 from "./pages/UserDashboardCommunities1";

/* ---------- Types ---------- */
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

/* ---------- Theme Context ---------- */
type ThemeContextType = {
  isDarkMode: boolean;
  toggleTheme: () => void;
};

export const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}

/* ---------- Main App Component ---------- */
export default function App() {
  const [view, setView] = useState<View>("landing");

  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [selectedRole, setSelectedRole] = useState<Role>("user");

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved === "dark";
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  });

  /* ---------- Theme Effect ---------- */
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

  /* ---------- Auth Handlers ---------- */
  function handleLogout() {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("adminMockApprovals");
    sessionStorage.removeItem("adminMockApprovalsSession");
    sessionStorage.removeItem("loginSessionId");
    setUser(null);
    window.location.href = "/";
  }

  function onSuccess(u: User) {
    sessionStorage.setItem("loginSessionId", Date.now().toString());
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));

    if (u.isAdmin) {
      window.location.href = "/admin";
      return;
    }

    if (u.role === "community_admin" && u.is_approved && u.community_id) {
      window.location.href = "/communityadmin/home";
      return;
    }

    if (u.role === "sponsor" && u.is_approved) {
      window.location.href = "/sponsor/home";
      return;
    }

    if (!u.is_approved && (u.role === "sponsor" || u.role === "community_admin")) {
      setView("pending");
      return;
    }

    window.location.href = "/home";
  }

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <Routes>
        {/* LANDING & AUTH */}
        <Route
          path="/"
          element={
            view === "signin" ? (
              <SignIn
                onSuccess={onSuccess}
                onNavigateToSignup={() => setView("signupflow")}
              />
            ) : view === "signupflow" ? (
              <SignUpFlow
                initialRole={selectedRole}
                onBack={() => setView("landing")}
                onCreated={onSuccess}
              />
            ) : view === "pending" ? (
              <div
                className={`min-h-screen flex items-center justify-center ${
                  isDarkMode ? "bg-gray-900" : "bg-gray-100"
                }`}
              >
                <div
                  className={`max-w-md w-full mx-4 p-8 rounded-xl shadow-lg text-center ${
                    isDarkMode ? "bg-gray-800" : "bg-white"
                  }`}
                >
                  <div className="text-5xl mb-4">⏳</div>

                  <h2
                    className={`text-xl font-bold mb-2 ${
                      isDarkMode ? "text-white" : "text-gray-900"
                    }`}
                  >
                    Approval Pending
                  </h2>

                  <p
                    className={`text-sm mb-6 ${
                      isDarkMode ? "text-gray-400" : "text-gray-500"
                    }`}
                  >
                    Your account is waiting for platform admin approval.
                  </p>

                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <Landing
                onLogin={() => setView("signin")}
                onSignup={(role) => {
                  setSelectedRole(role);
                  setView("signupflow");
                }}
              />
            )
          }
        />

        {/* COMMUNITY ADMIN */}
        <Route path="/communityadmin/home" element={<CommunityAdminHomePage />} />
        <Route path="/communityadmin/home/create-post" element={<CommunityAdminHomePage />} />
        <Route path="/communityadmin/home/create-event" element={<CommunityAdminHomePage />} />
        <Route path="/communityadmin/proposal" element={<CommunityAdminProposalRepository />} />
        <Route
          path="/communityadmin/proposal/create-proposal"
          element={<CommunityAdminProposalRepository />}
        />

        {/* SPONSOR */}
        <Route path="/sponsor/home" element={<SponsorDashboard />} />
        <Route path="/sponsor/proposals" element={<SponsorProposalRepository />} />

        {/* ADMIN */}
        <Route path="/admin" element={<AdminDashboard onLogout={handleLogout} />} />

        {/* DEFAULT USER HOME */}
        <Route
          path="/home"
          element={
            user ? (
              <div style={{ padding: "2rem" }}>
                <h2>Welcome to Linkara</h2>
                <p>
                  Signed in as <strong>{user.email}</strong> — Role:{" "}
                  {user.role || "volunteer"}
                </p>
                <button
                  onClick={handleLogout}
                  style={{
                    marginTop: "1rem",
                    padding: "0.5rem 1rem",
                    background: "#ef4444",
                    color: "white",
                    borderRadius: "8px",
                  }}
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <Navigate to="/" />
            )
          }
        />

        {/* CATCH ALL */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </ThemeContext.Provider>
  );
}
