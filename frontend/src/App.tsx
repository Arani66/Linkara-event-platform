import React, { useState, useEffect, useMemo, createContext, useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { CssBaseline } from "@mui/material";
import { createTheme, ThemeProvider as MuiThemeProvider } from "@mui/material/styles";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Landing from "./pages/Landing";
import SignUpFlow from "./pages/SignUpFlow";
import AdminDashboard from "./pages/mainAdmin/AdminDashboard";
import CommunityAdminHomePage from "./pages/community/CommunityAdminHomePage";
import CommunityAdminProposalRepository from "./pages/community/CommunityAdminProposalRepository";
import SponsorDashboard from "./pages/sponsor/SponsorDashboard";
import SponsorProposalRepository from "./pages/sponsor/SponsorProposalRepository";
import SponsorProfilePage from "./pages/sponsor/SponsorProfilePage";
import UserDashboardCommunities1 from "./pages/User/UserDashboardCommunities1";
import SponsorshipDashboardSponsorship from "./pages/sponsor/SponsorDashboardSponsorship";
import UserDashboardCommunities2 from "./pages/User/UserDashboardCommunities2";
import UserHomePage from "./pages/User/UserHomePage"
import CreateSponsorEvent from "./pages/CreateSponsorEvent";
import VolunteerProfilePage from "./pages/Volunteer/VolunteerProfilePage";
import CommunityAdminSponsorship from "./pages/community/CommunityAdminSponsorship";
import CommunityAdminsSponsors from "./pages/community/CommunityAdminSponsors";
import UserSponsorPage from "./pages/User/UserSponsorPage";
import UserEventDashboard from "./pages/UserEventDashboard";
import AuthCallback from "./pages/AuthCallback";

/* ---------- Protected Route ---------- */
const ProtectedRoute: React.FC<{ allowedRoles: string[]; children: React.ReactNode }> = ({ allowedRoles, children }) => {
  try {
    const raw = localStorage.getItem("user");
    if (!raw || raw === "undefined") return <Navigate to="/" />;
    const user = JSON.parse(raw);
    const role = (user?.role || "").toLowerCase();
    if (!role || !allowedRoles.includes(role)) return <Navigate to="/" />;
    return <>{children}</>;
  } catch {
    return <Navigate to="/" />;
  }
};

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
  // Replace lines 59-62 with this:
  const [user, setUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("user");

    // Safety check: Ensure it's not null AND not the literal string "undefined"
    if (savedUser && savedUser !== "undefined") {
      try {
        return JSON.parse(savedUser);
      } catch (e) {
        console.error("Invalid JSON in localStorage:", e);
        return null;
      }
    }
    return null;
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

  const muiTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: isDarkMode ? "dark" : "light",
          primary: {
            main: "#0D3B4C",
          },
          background: {
            default: isDarkMode ? "#0b1220" : "#f4f7fb",
            paper: isDarkMode ? "#111827" : "#ffffff",
          },
        },
      }),
    [isDarkMode]
  );

  /* ---------- Auth Handlers ---------- */
  function handleLogout() {
    // ✅ Resolved Conflict: Combined all clear logic
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    sessionStorage.removeItem("adminMockApprovals");
    sessionStorage.removeItem("adminMockApprovalsSession");
    sessionStorage.removeItem("loginSessionId");
    setUser(null);
    window.location.href = "/"; // Reset to landing
  }

  function onSuccess(u: User) {
    sessionStorage.setItem("loginSessionId", Date.now().toString());
    setUser(u);
    localStorage.setItem("user", JSON.stringify(u));

    const normalizedRole = (u.role || '').toLowerCase();
    const isApproved = u.is_approved !== false;

    console.log('🔄 Redirecting user:', normalizedRole, { is_approved: isApproved, community_id: u.community_id, isAdmin: u.isAdmin });

    // 🔹 PLATFORM ADMIN
    if (u.isAdmin || normalizedRole === 'platform_admin' || normalizedRole === 'admin') {
      console.log('📊 Redirecting to ADMIN dashboard');
      window.location.href = "/admin";
      return;
    }

    // 🔹 COMMUNITY ADMIN (Approved)
    // community_id can be null in some seed/schema states; still route to dashboard.
    if (normalizedRole === "community_admin" && isApproved) {
      console.log('🏘️ Redirecting to COMMUNITY ADMIN home');
      window.location.href = "/communityadmin/home";
      return;
    }

    // 🔹 SPONSOR (Approved)
    if (normalizedRole === "sponsor" && isApproved) {
      console.log('💼 Redirecting to SPONSOR proposals');
      window.location.href = "/sponsor/proposals";
      return;
    }

    // 🔹 VOLUNTEER / USER (Approved)
    if ((normalizedRole === "volunteer" || normalizedRole === "user") && isApproved) {
      console.log('👥 Redirecting to USER home');
      window.location.href = "/user/home";  
      return;
    }

    // 🔹 PENDING ACCOUNTS
    if (!isApproved && (normalizedRole === "sponsor" || normalizedRole === "community_admin")) {
      console.log('⏳ Account pending approval');
      setView("pending");
      return;
    }

    // 🔹 DEFAULT FALLBACK
    console.log('⚠️ No matching redirect condition - using fallback');
    window.location.href = "/home";
  }

  return (
    <ThemeContext.Provider value={{ isDarkMode, toggleTheme }}>
      <MuiThemeProvider theme={muiTheme}>
        <CssBaseline />
        <Routes>
          {/* LANDING & AUTHENTICATION */}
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

          <Route path="/auth/callback" element={<AuthCallback />} />

          {/* COMMUNITY ADMIN PROTECTED ROUTES */}
          <Route path="/communityadmin/home" element={<ProtectedRoute allowedRoles={["community_admin"]}><CommunityAdminHomePage /></ProtectedRoute>} />
          <Route path="/communityadmin/home/create-post" element={<ProtectedRoute allowedRoles={["community_admin"]}><CommunityAdminHomePage /></ProtectedRoute>} />
          <Route path="/communityadmin/home/create-event" element={<ProtectedRoute allowedRoles={["community_admin"]}><CommunityAdminHomePage /></ProtectedRoute>} />
          <Route path="/communityadmin/proposal" element={<ProtectedRoute allowedRoles={["community_admin"]}><CommunityAdminProposalRepository /></ProtectedRoute>} />
          <Route path="/communityadmin/proposal/create-proposal" element={<ProtectedRoute allowedRoles={["community_admin"]}><CommunityAdminProposalRepository /></ProtectedRoute>} />
          <Route path="/communityadmin/sponsorship" element={<ProtectedRoute allowedRoles={["community_admin"]}><CommunityAdminSponsorship /></ProtectedRoute>} />
          <Route path="/communityadmin/sponsors" element={<ProtectedRoute allowedRoles={["community_admin"]}><CommunityAdminsSponsors /></ProtectedRoute>} />
          <Route path="/communityadmin/createsponsorevent" element={<ProtectedRoute allowedRoles={["community_admin"]}><CreateSponsorEvent isOpen={true} onSubmit={() => {}} onCancel={() => {}} /></ProtectedRoute>} />

          {/* SPONSOR PROTECTED ROUTES */}
          <Route path="/sponsor/proposals" element={<ProtectedRoute allowedRoles={["sponsor"]}><SponsorProposalRepository /></ProtectedRoute>} />
          <Route path="/sponsor/sponsorships" element={<ProtectedRoute allowedRoles={["sponsor"]}><SponsorshipDashboardSponsorship /></ProtectedRoute>} />
          <Route path="/sponsor/profile" element={<ProtectedRoute allowedRoles={["sponsor"]}><SponsorProfilePage /></ProtectedRoute>} />
          <Route path="/sponsor/sponsors" element={<ProtectedRoute allowedRoles={["sponsor"]}><SponsorDashboard /></ProtectedRoute>} />

          {/*USER ROUTES */}
          <Route path="/user/home" element={<ProtectedRoute allowedRoles={["volunteer", "user"]}><UserHomePage /></ProtectedRoute>} />
          <Route path="/user/communities" element={<ProtectedRoute allowedRoles={["volunteer", "user"]}><UserDashboardCommunities1 /></ProtectedRoute>} />
          <Route path="/user/communities2" element={<ProtectedRoute allowedRoles={["volunteer", "user"]}><UserDashboardCommunities2 /></ProtectedRoute>} />
          <Route path="/volunteer/profile" element={<ProtectedRoute allowedRoles={["volunteer", "user"]}><VolunteerProfilePage /></ProtectedRoute>} />
          <Route path="/user/sponsors" element={<ProtectedRoute allowedRoles={["volunteer", "user"]}><UserSponsorPage /></ProtectedRoute>} />
          <Route path="/user/userevents" element={<ProtectedRoute allowedRoles={["volunteer", "user"]}><UserEventDashboard /></ProtectedRoute>} />

          {/* PLATFORM ADMIN ROUTE */}
          <Route path="/admin" element={<AdminDashboard onLogout={handleLogout} />} />

          {/* VOLUNTEER / DEFAULT HOME */}
          <Route path="/home" element={
            user ? (
              <div style={{ padding: "2rem" }}>
                <h2>Welcome to Linkara</h2>
                <p>Signed in as <strong>{user.email}</strong> — Role: {user.role || "volunteer"}</p>
                <button onClick={handleLogout} style={{ marginTop: '1rem', padding: '0.5rem 1rem', background: '#ef4444', color: 'white', borderRadius: '8px' }}>Sign Out</button>
              </div>
            ) : <Navigate to="/" />
          } />

          {/* CATCH ALL */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </MuiThemeProvider>
    </ThemeContext.Provider>
  );
}