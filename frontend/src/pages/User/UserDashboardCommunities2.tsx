import React, { useState, useEffect } from "react";
import Sidebar from "../../components/Sidebar";
import TopBar from "../../components/Topbar";
import CommunityCard from "../../components/community/CommunityCard";
import { useTheme } from "../../App";
import Footer from "../../components/Footer";
import { LayoutGrid, MessageSquare, Calendar as CalendarIcon } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useNavigate, useLocation } from "react-router-dom"; 
 
import EventPostCard from "../../components/EventPostCard";
import NewEventCard from "../../components/NewEventCard";
import { communityAPI } from "../../api";

type FeedTab = "posts" | "events" | "all";

const UserDashboardCommunities2: React.FC = () => {
    const { isDarkMode } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    // Catch the ID that was passed from the previous page. 
    // If we just refreshed the page directly, it safely falls back to undefined.
    const activeCommunityId = location.state?.activeCommunityId;
    
    // --- STATE FOR REAL DATA ---
    const [activeTab, setActiveTab] = useState<FeedTab>("all");
    const [events, setEvents] = useState<any[]>([]);
    const [posts, setPosts] = useState<any[]>([]);
    const [myCommunities, setMyCommunities] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    

    // --- FETCH THE REAL DATA ---
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                const API_BASE_URL = 'http://localhost:5001';

                // 1. Fetch the Feed (Now it asks for the SPECIFIC community!)
                const feed = await communityAPI.getFeed(activeCommunityId);

                const userStr = localStorage.getItem('user');
                const currentUser = userStr ? JSON.parse(userStr) : null;
                const userCommunityId = currentUser?.community_id || 1; 

                const targetCommunityId = activeCommunityId || userCommunityId;

                if (!targetCommunityId) {
                    console.error("No community ID found!");
                    setLoading(false);
                    return;
                }

                // 3. Fetch the Feed
                
                const transformedEvents = feed.events?.map((e: any) => ({
                    id: e.id,
                    eventName: e.title,
                    description: e.description,
                    image: e.image_url ? `${API_BASE_URL}${e.image_url}` : undefined,
                    isPublic: e.is_public,
                    createdAt: e.created_at,
                    type: 'event' as const
                })) || [];

                const transformedPosts = feed.posts?.map((p: any) => ({
                    id: p.id,
                    heading: p.caption,
                    description: p.description || p.caption,
                    image: p.image_url ? `${API_BASE_URL}${p.image_url}` : undefined,
                    createdAt: p.created_at,
                    type: 'post' as const
                })) || [];

                setEvents(transformedEvents);
                setPosts(transformedPosts);

                // Fetch My Communities (Right Sidebar) using his API!
                const allCommunities = await communityAPI.getAll();
            

                // Filter to only show communities I am a member of
                const myComms = allCommunities
                    .filter((c: any) => c.id === userCommunityId)
                    .map((c: any) => ({
                        id: c.id,
                        name: c.name,
                        institution: "Informatics Institute of Technology",
                        logo: c.logo_url ? `${API_BASE_URL}${c.logo_url}` : "https://via.placeholder.com/150",
                        isMember: true,
                    }));

                setMyCommunities(myComms);

            } catch (err) {
                console.error('Failed to fetch dashboard data:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // --- feed FILTER LOGIC ---
    const getFilteredFeed = () => {
        const allFeed = [...posts, ...events].sort((a, b) => {
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        });

        if (activeTab === "posts") return allFeed.filter(item => item.type === 'post');
        if (activeTab === "events") return allFeed.filter(item => item.type === 'event');
        return allFeed;
    };

    const feedData = getFilteredFeed();

    // Styling logic for tabs
    const activeTabStyle = isDarkMode ? "bg-gray-700 text-blue-400" : "bg-white text-[#04445F]";
    const inactiveTabStyle = isDarkMode ? "text-gray-400 hover:bg-gray-800" : "text-slate-600 hover:bg-slate-200";

    return (
        <div className="flex flex-col md:flex-row h-screen w-full overflow-hidden bg-[#F8F9FA] dark:bg-slate-950">
            <Sidebar />
            <div className="flex-1 flex flex-col min-w-0 h-full">
                <TopBar />
                
                <main className="flex-1 flex overflow-hidden relative">
                    
                    {/* MIDDLE SCROLL SECTION (The Feed) */}
                    <div className={`flex-1 flex flex-col overflow-y-auto relative ${isDarkMode ? "bg-slate-900" : "bg-[#F4F4F4]"}`}>
                        <div className="flex-1 pb-20 max-w-[680px] mx-auto w-full px-4 py-6">

                          {/*  ADDED: The Back Button */}
                            <button 
                                onClick={() => navigate("/user/communities")} // Ensure this matches your route for Dashboard 1!
                                className={`mb-4 text-sm font-bold flex items-center hover:underline transition-colors ${
                                    isDarkMode ? "text-slate-300 hover:text-white" : "text-[#04445F] hover:text-[#4EBE81]"
                                }`}
                            >
                                ← Back to Communities
                            </button>
                            
                            {/* TAB NAVIGATION */}
                            <div className={`rounded-2xl overflow-hidden border mb-6 shadow-sm ${isDarkMode ? "border-gray-700 bg-gray-900" : "border-gray-200 bg-white"}`}>
                                <div className={`px-4 py-3 flex gap-2 border-b ${isDarkMode ? "border-slate-800 bg-slate-900" : "border-gray-200 bg-gray-50"}`}>
                                    <button onClick={() => setActiveTab("all")} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === "all" ? activeTabStyle : inactiveTabStyle}`}>
                                        <LayoutGrid size={16} /> All
                                    </button>
                                    <button onClick={() => setActiveTab("posts")} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === "posts" ? activeTabStyle : inactiveTabStyle}`}>
                                        <MessageSquare size={16} /> Posts
                                    </button>
                                    <button onClick={() => setActiveTab("events")} className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all ${activeTab === "events" ? activeTabStyle : inactiveTabStyle}`}>
                                        <CalendarIcon size={16} /> Events
                                    </button>
                                </div>

                                {/* THE ACTUAL FEED */}
                                <div className="p-4 space-y-4">
                                    {loading ? (
                                        <p className="text-center py-10 text-gray-500">Loading feed...</p>
                                    ) : feedData.length > 0 ? (
                                        <AnimatePresence mode="wait">
                                            {feedData.map((item) => (
                                                <motion.div key={`${item.type}-${item.id}`} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                                                    {item.type === 'post' ? (
                                                        <EventPostCard {...item} /> 
                                                    ) : (
                                                        <NewEventCard {...item} />
                                                    )}
                                                </motion.div>
                                            ))}
                                        </AnimatePresence>
                                    ) : (
                                        <div className={`flex flex-col items-center justify-center py-16 ${isDarkMode ? "text-slate-500" : "text-gray-400"}`}>
                                            <LayoutGrid size={48} className="mb-4 opacity-30" />
                                            <p className="text-sm font-medium italic">
                                                {activeTab === "posts" && "No posts found."}
                                                {activeTab === "events" && "No events found."}
                                                {activeTab === "all" && "No activity found in your communities."}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                        </div>
                        <Footer />
                    </div>

                    {/* RIGHT SIDEBAR */}
                    <aside className={`hidden lg:flex w-1/4 flex-col p-6 overflow-y-auto border-l z-10 ${isDarkMode ? "bg-slate-950 border-slate-800" : "bg-white border-gray-200"}`}>
                        <h2 className={`text-sm font-bold mb-4 ${isDarkMode ? "text-slate-100" : "text-[#04445F]"}`}>
                            My Communities
                        </h2>
                        <div className="flex flex-col gap-4">
                            {myCommunities.map((card) => (
                                <CommunityCard key={card.name} {...card} />
                            ))}
                        </div>
                    </aside>

                </main>
            </div>
        </div>
    );
};

export default UserDashboardCommunities2;