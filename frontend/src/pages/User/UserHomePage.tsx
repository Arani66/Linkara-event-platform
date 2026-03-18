import { useTheme } from "../../App";
import UserTopBar from "../../components/Users/UserTopbar";
import Sidebar from "../../components/Sidebar";
import RightPanel from "../../components/RightPanelwithFilter";
import bankBanner from '../../assets/bankBanner.jpg';
import bussinesBanner from '../../assets/BussinessBanner.jpg';
import shopbanner from '../../assets/shopbanner.jpg';
import AutoCarousel from "../../components/Users/Slider";
import { useEffect, useState, useMemo } from "react";
import UserSmallEventCard from "../../components/Users/UserEventCard";
import UserEventCard from "../../components/UserEventCard";
import { eventsAPI, EventItem } from "../../api/events.api";

function UserHomePage() {
  const { isDarkMode } = useTheme();

  // --- DATA STATE ---
  const [suggestedEvents, setSuggestedEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);
  const [interestedIds, setInterestedIds] = useState<number[]>([]);

  // --- FILTER STATE ---  ✅ moved after suggestedEvents declaration
  const [filterInstitute, setFilterInstitute] = useState("");
  const [filterClub, setFilterClub] = useState("");
  const [filterCategory, setFilterCategory] = useState("");

  const [isRightPanelOpen, setIsRightPanelOpen] = useState(false);

  // --- FILTERED EVENTS --- ✅ now suggestedEvents is declared above
  const filteredEvents = useMemo(() => {
    return suggestedEvents.filter((e) => {
      const matchesCategory = filterCategory === "" || e.category === filterCategory;
      const matchesClub = filterClub === "" || e.community_name === filterClub;
      return matchesCategory && matchesClub;
    });
  }, [suggestedEvents, filterCategory, filterClub]);

  // --- FETCH ---
  useEffect(() => {
    const fetchSuggested = async () => {
      try {
        const data = await eventsAPI.getSuggestedEvents();
        console.log("API response:", data);
        setSuggestedEvents(data);
        const registeredIds = data
          .filter((e: any) => e.is_registered)
          .map((e: any) => e.id);
        setInterestedIds(registeredIds);
      } catch (err) {
        console.error("Failed to fetch suggested events:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchSuggested();
  }, []);

  useEffect(() => {
  if (suggestedEvents.length > 0) {
    console.log("community_name:", suggestedEvents[0].community_name);
    console.log("category:", suggestedEvents[0].category);
  }
}, [suggestedEvents]);

  const handleInterested = async (eventId: number) => {
    try {
      if (interestedIds.includes(eventId)) {
        await eventsAPI.removeInterest(eventId);
        setInterestedIds((prev) => prev.filter((id) => id !== eventId));
      } else {
        await eventsAPI.markInterest(eventId);
        setInterestedIds((prev) => [...prev, eventId]);
      }
    } catch (err: any) {
      if (err?.response?.status === 409) {
        setInterestedIds((prev) => [...prev, eventId]);
      } else {
        console.error("Failed to update interest:", err);
      }
    }
  };

  const getImageUrl = (urls: string[]) => {
    if (!urls || urls.length === 0) return undefined;
    const url = urls[0];
    if (url.startsWith("http")) return url;
    const cleanUrl = url.replace(/\\/g, "/");
    return `http://localhost:5001/${cleanUrl}`;
  };

  const images: string[] = [bankBanner, bussinesBanner, shopbanner];

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className='flex-1 flex flex-col'>
        <UserTopBar 
         setIsRightPanelOpen={setIsRightPanelOpen}
        />
        <div className="flex flex-1 overflow-hidden">
          <div className={`flex-1 overflow-y-auto p-6 flex flex-col gap-6 ${isDarkMode ? "bg-gray-900" : "bg-white"}`}>
            <AutoCarousel images={images} interval={3000} />
            <div className="flex flex-col gap-6">

              {/* Suggested Events */}
              <section>
                <div className="flex items-center gap-2 mb-4">
                  <h2 className={`text-lg font-bold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}>
                    Suggested For You
                  </h2>
                </div>

                {loading ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                      <div key={i} className={`rounded-3xl h-64 animate-pulse ${
                        isDarkMode ? "bg-slate-800" : "bg-gray-100"
                      }`} />
                    ))}
                  </div>
                ) : filteredEvents.length === 0 ? (
                  <div className={`flex items-center justify-center py-10 rounded-2xl border-2 border-dashed ${
                    isDarkMode ? "border-slate-700 text-slate-500" : "border-gray-200 text-gray-400"
                  }`}>
                    <p className="text-sm italic">No suggestions yet. Update your interests to get personalised recommendations!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredEvents.map((event) => (   // ✅ filteredEvents not suggestedEvents
                      <UserSmallEventCard
                        key={event.id}
                        id={event.id}
                        title={event.heading}
                        location={event.location}
                        eventDate={event.event_date}
                        eventTime={event.event_time}
                        clubName={event.community_name}
                        imageUrl={getImageUrl(event.image_urls)}
                        visibility={event.access_type === "Public" ? "Public" : "Private"}
                        onClick={() => setSelectedEvent(event)}
                      />
                    ))}
                  </div>
                )}
              </section>

            </div>
          </div>

          {/* ✅ RightPanel with filter props */}
          <RightPanel
            isDarkMode={isDarkMode}
            isMobileOpen={isRightPanelOpen}
            onClose={() => setIsRightPanelOpen(false)}
            filterInstitute={filterInstitute}
            filterClub={filterClub}
            filterCategory={filterCategory}
            onInstituteChange={setFilterInstitute}
            onClubChange={setFilterClub}
            onCategoryChange={setFilterCategory}
          />
        </div>
      </div>

      {/* POPUP */}
      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setSelectedEvent(null)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <UserEventCard
              id={selectedEvent.id}
              title={selectedEvent.heading}
              description={selectedEvent.description}
              date={selectedEvent.event_date}
              time={selectedEvent.event_time}
              location={selectedEvent.location}
              clubName={selectedEvent.community_name}
              imageUrl={getImageUrl(selectedEvent.image_urls)}
              field_name={selectedEvent.field_name}
              field_link={selectedEvent.field_link}
              isInterested={interestedIds.includes(selectedEvent.id)}
              onInterested={handleInterested}
              onClose={() => setSelectedEvent(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default UserHomePage;