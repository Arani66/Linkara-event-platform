import React, { useState, useEffect, createContext, useContext } from "react";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Landing from "./pages/Landing";
import SignUpFlow from "./pages/SignUpFlow";
import AdminDashboard from "./pages/mainAdmin/AdminDashboard";
import CommunityAdminHomePage from "./pages/community/CommunityAdminHomePage";
import CommunityAdminDashboard2 from "./pages/CommunityAdminDashboard2";
import CommunityAdminEventsPage from "./pages/CommunityAdminEventsPage";
import Footer from "./components/Footer";
import SponsorDashboard from "./pages/SponsorDashboard";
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
    sessionStorage.removeItem("adminMockApprovals");
    sessionStorage.removeItem("adminMockApprovalsSession");
    sessionStorage.removeItem("loginSessionId");
    setUser(null);
    setView("landing");
  }

  function onSuccess(u: User) {
    sessionStorage.setItem("loginSessionId", Date.now().toString());
    setUser(u);

    // Platform admin → admin dashboard
    if (u.isAdmin) {
      setView("admin");
      return;
    }

    // Approved community_admin with a community → community admin dashboard
    if (u.role === "community_admin" && u.is_approved && u.community_id) {
      setView("community_admin");
      return;
    }

    // Pending approval (sponsor or community_admin not yet approved)
    if (
      !u.is_approved &&
      (u.role === "sponsor" || u.role === "community_admin")
    ) {
      setView("pending");
      return;
    }

    // Everyone else (volunteers, etc.) → home
    setView("home");
  }

  // ============================================================
  // AUTH VIEWS (no theme wrapper needed)
  // ============================================================

  if (view === "signin") {
    return (
      <SignIn
        onSuccess={onSuccess}
        onNavigateToSignup={() => setView("signupflow")}
      />
    );
  }

  if (view === "signupflow") {
    return (
      <SignUpFlow
        initialRole={selectedRole}
        onBack={() => setView("landing")}
        onCreated={(u) => {
          onSuccess(u);
        }}
      />
    );
  }

  if (view === "landing") {
    return (
      <Landing
        onLogin={() => setView("signin")}
        onSignup={(role) => {
          setSelectedRole(role);
          setView("signupflow");
        }}
      />
    );
  }

  // ============================================================
  // THEMED VIEWS (wrapped in ThemeContext)
  // ============================================================

  // Platform admin dashboard
  if (view === "admin" && user?.isAdmin) {
    return (
      <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
        <AdminDashboard onLogout={handleLogout} />
      </ThemeContext.Provider>
    );
  }

  // Community admin dashboard
  if (view === "community_admin" && user?.role === "community_admin") {
    return (
      <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
        <CommunityAdminHomePage />
      </ThemeContext.Provider>
    );
  }

  // Pending approval screen
  if (view === "pending" && user) {
    return (
      <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
        <div
          className={`min-h-screen flex items-center justify-center ${isDarkMode ? "bg-gray-900" : "bg-gray-100"}`}
        >
          <div
            className={`max-w-md w-full mx-4 p-8 rounded-xl shadow-lg text-center ${isDarkMode ? "bg-gray-800" : "bg-white"}`}
          >
            <div className="text-5xl mb-4">⏳</div>
            <h2
              className={`text-xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}
            >
              Approval Pending
            </h2>
            <p
              className={`text-sm mb-6 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}
            >
              Your account is waiting for platform admin approval. You'll be
              notified once it's reviewed.
            </p>
            <p
              className={`text-xs mb-6 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}
            >
              Signed in as <strong>{user.email}</strong>
            </p>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm rounded-lg bg-red-500 text-white hover:bg-red-600 transition"
            >
              Sign Out
            </button>
          </div>
        </div>
      </ThemeContext.Provider>
    );
  }

  // Default home (volunteers and other roles)
  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <main style={{ fontFamily: "system-ui, sans-serif", padding: "2rem" }}>
        {view === "signup" && !user && <SignUp onSuccess={onSuccess} />}

        {view === "home" && user && (
          <div>
            <h2>Welcome</h2>
            <p>
              Signed in as <strong>{user.email}</strong> — Role:{" "}
              {user.role || "volunteer"}
            </p>
            <button onClick={handleLogout}>Sign Out</button>
          </div>
        )}
      </main>
    </ThemeContext.Provider>
  );
}
