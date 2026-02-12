import React, { useState, useContext, useEffect } from "react";
import { CheckCircle2, CalendarRange, ChevronFirst, ChevronLast, Menu, X, LogOut, Gift, Users } from "lucide-react";
import logo from "../../assets/new_linkara_logo.png";
import { ThemeContext } from "../../App";

export type AdminNavKey = "approvals" | "events" | "sponsors" | "communities";

interface AdminSidebarProps {
  active: AdminNavKey;
  onSelect: (key: AdminNavKey) => void;
  onLogout?: () => void;
}

interface Community {
  id: number;
  club_name: string;
  email?: string;
}

const navItems: { key: AdminNavKey; label: string; icon: React.ElementType }[] = [
  { key: "approvals", label: "Approvals", icon: CheckCircle2 },
  { key: "events", label: "Events", icon: CalendarRange },
  { key: "sponsors", label: "Sponsors", icon: Gift },
  { key: "communities", label: "Communities", icon: Users },
];

const AdminSidebar: React.FC<AdminSidebarProps> = ({ active, onSelect, onLogout }) => {
  const themeContext = useContext(ThemeContext)
  const isDarkMode = themeContext?.isDarkMode ?? false
  const [mobileOpen, setMobileOpen] = useState(false);
  const [communities, setCommunities] = useState<Community[]>([]);
  const [suggestedCommunities, setSuggestedCommunities] = useState<Community[]>([]);

  useEffect(() => {
    // Fetch communities data
    const fetchCommunities = async () => {
      try {
        const response = await fetch("/api/admin/communities");
        if (response.ok) {
          const data = await response.json();
          setCommunities(data.myCommunities || []);
          setSuggestedCommunities(data.suggestedCommunities || []);
        }
      } catch (error) {
        console.error("Failed to fetch communities:", error);
      }
    };

    if (active === "communities") {
      fetchCommunities();
    }
  }, [active]);

  const toggleMobile = () => setMobileOpen((prev) => !prev);

  const handleSelect = (key: AdminNavKey) => {
    onSelect(key);
    setMobileOpen(false);
  };

  return (
    <>
      <button
        className="md:hidden fixed top-4 left-4 z-50 rounded-lg bg-primary p-2 text-white shadow-lg"
        onClick={toggleMobile}
        aria-label="Toggle sidebar"
      >
        {mobileOpen ? <X /> : <Menu />}
      </button>

      {mobileOpen && <div className="fixed inset-0 z-40 bg-black/30 md:hidden" onClick={toggleMobile} />}

      <aside
        className={`
          fixed top-0 left-0 z-50 flex h-screen w-64 flex-col shadow-2xl
          transition-all duration-300 ease-in-out
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0
          ${isDarkMode ? 'bg-slate-900 border-slate-700' : 'bg-white border-gray-100'}
        `}
      >
        <div className={`flex items-center border-b px-4 py-4 ${isDarkMode ? 'border-slate-700' : 'border-gray-100'}`}>
          <img
            src={logo}
            alt="Linkara"
            className="w-36 transition-all duration-300"
          />
        </div>

        <nav className="flex-1 space-y-2 px-2 py-4">
          {navItems.map(({ key, label, icon: Icon }) => {
            const isActive = active === key;
            return (
              <button
                key={key}
                onClick={() => handleSelect(key)}
                className={`
                  group relative flex w-full items-center h-12 rounded-full px-3
                  transition-all duration-300 text-primary
                  justify-start
                  ${isActive ? "bg-primary text-white" : isDarkMode ? "hover:bg-slate-800 hover:text-primary" : "hover:bg-primary hover:text-white"}
                `}
              >
                <Icon className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110" />
                <span
                  className="ml-3 transition-all duration-300 opacity-100 w-auto translate-x-0"
                >
                  {label}
                </span>
              </button>
            );
          })}
        </nav>

        {active === "communities" && (
          <div className={`flex-1 overflow-y-auto px-2 py-4 space-y-6 ${isDarkMode ? 'bg-slate-800' : 'bg-gray-50'}`}>
            {/* My Communities Section */}
            <div>
              <h3 className={`text-sm font-semibold mb-3 px-3 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                My Communities
              </h3>
              <div className="space-y-2">
                {communities.length > 0 ? (
                  communities.map((community) => (
                    <button
                      key={community.id}
                      className={`w-full p-3 rounded-lg border-l-4 border-primary transition-all text-left ${
                        isDarkMode
                          ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                          : "bg-white hover:shadow-md text-gray-800"
                      }`}
                    >
                      <p className="font-medium text-sm">{community.club_name}</p>
                      <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                        {community.email || "Community"}
                      </p>
                    </button>
                  ))
                ) : (
                  <p className={`text-xs px-3 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                    No communities yet
                  </p>
                )}
              </div>
            </div>

            {/* Suggested Communities Section */}
            <div>
              <h3 className={`text-sm font-semibold mb-3 px-3 ${isDarkMode ? 'text-slate-300' : 'text-gray-700'}`}>
                Suggested Communities
              </h3>
              <div className="space-y-2">
                {suggestedCommunities.length > 0 ? (
                  suggestedCommunities.map((community) => (
                    <button
                      key={community.id}
                      className={`w-full p-3 rounded-lg border-l-4 border-gray-300 transition-all text-left ${
                        isDarkMode
                          ? "bg-slate-700 hover:bg-slate-600 text-slate-100"
                          : "bg-white hover:shadow-md text-gray-800"
                      }`}
                    >
                      <p className="font-medium text-sm">{community.club_name}</p>
                      <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                        {community.email || "Community"}
                      </p>
                    </button>
                  ))
                ) : (
                  <p className={`text-xs px-3 ${isDarkMode ? 'text-slate-400' : 'text-gray-500'}`}>
                    No suggested communities
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        <div className={`border-t px-2 py-4 ${isDarkMode ? 'border-slate-700' : 'border-gray-100'}`}>
          <button
            onClick={onLogout}
            className={`
              group relative flex h-12 w-full items-center rounded-full px-3 transition
              justify-start
              ${isDarkMode ? 'text-red-400 hover:bg-red-900/20 hover:text-red-300' : 'text-red-500 hover:bg-red-50 hover:text-red-600'}
            `}
          >
            <LogOut className="h-5 w-5 shrink-0 transition-transform duration-300 group-hover:scale-110" />
            <span
              className="ml-3 transition-all duration-300 opacity-100 w-auto translate-x-0"
            >
              Logout
            </span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
