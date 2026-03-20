import React, { useMemo, useState } from 'react';
import AdminTopbar from '../../components/mainAdmin/AdminTopbar';
import AdminRightPanel from '../../components/mainAdmin/AdminRightPanel';
import UserSmallEventCard from '../../components/Users/UserEventCard';
import UserEventCard from '../../components/UserEventCard';
import { useTheme } from '../../App';
import AutoCarousel from '../../components/Users/Slider';
import bankBanner from '../../assets/bankBanner.jpg';
import bussinesBanner from '../../assets/BussinessBanner.jpg';
import shopbanner from '../../assets/shopbanner.jpg';

interface Event {
  id: number;
  title: string;
  date: string;
  location: string;
  imageUrl: string;
  category: string;
  description?: string;
  field_name?: string;
  field_link?: string;
  eventDate?: string;
  eventTime?: string;
  clubName?: string;
  institute?: string;
  visibility?: 'Public' | 'Private';
}

interface AdminEventsPageProps {
  filteredEvents: Event[];
  eventsSearchQuery: string;
  setEventsSearchQuery: (query: string) => void;
  onSearch: (query: string) => void;
  onCreate: () => void;
  onHelp: () => void;
  onNotifications: () => void;
  onSettings: () => void;
  onEventDelete: (id: number) => void;
  onRightPanelOpen: (open: boolean) => void;
  isRightPanelOpen: boolean;
  notifications?: { id: number; name: string; email: string; role?: string }[];
  onNotificationClick?: (id: number) => void;
  isSidebarOpen?: boolean;
  onSidebarToggle?: () => void;
}

const AdminEventsPage: React.FC<AdminEventsPageProps> = ({
  filteredEvents,
  eventsSearchQuery,
  setEventsSearchQuery,
  onSearch,
  onCreate,
  onHelp,
  onNotifications,
  onSettings,
  onEventDelete,
  onRightPanelOpen,
  isRightPanelOpen,
  notifications = [],
  onNotificationClick,
  isSidebarOpen = false,
  onSidebarToggle = () => {},
}) => {
  const { isDarkMode } = useTheme();
  const banners: string[] = [bankBanner, bussinesBanner, shopbanner];
  const [filterInstitute, setFilterInstitute] = useState('');
  const [filterClub, setFilterClub] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const visibleEvents = useMemo(() => {
    return filteredEvents.filter((event) => {
      const normalizedCategory = (event.category || '').toLowerCase();
      const normalizedClub = (event.clubName || '').toLowerCase();
      const normalizedInstitute = (event.institute || '').toLowerCase();

      const matchesCategory =
        filterCategory === '' || normalizedCategory.includes(filterCategory.toLowerCase());
      const matchesClub =
        filterClub === '' || normalizedClub.includes(filterClub.toLowerCase());
      const matchesInstitute =
        filterInstitute === '' || normalizedInstitute.includes(filterInstitute.toLowerCase());

      return matchesCategory && matchesClub && matchesInstitute;
    });
  }, [filteredEvents, filterCategory, filterClub, filterInstitute]);

  const getEventDateParts = (raw: string): { eventDate?: string; eventTime?: string } => {
    if (!raw) return {};
    const parts = raw.split('-').map((part) => part.trim());
    if (parts.length >= 2) {
      return {
        eventDate: parts[0],
        eventTime: parts.slice(1).join(' - '),
      };
    }
    return { eventDate: raw };
  };

  return (
    <>
      <AdminTopbar
        searchText={eventsSearchQuery}
        setSearchText={setEventsSearchQuery}
        showCreateButton={true}
        onSearch={onSearch}
        onHelp={onHelp}
        onNotifications={onNotifications}
        onSettings={onSettings}
        onCreate={onCreate}
        setIsRightPanelOpen={onRightPanelOpen}
        showCalendarOption={true}
        notifications={notifications}
        onNotificationClick={onNotificationClick}
        isSidebarOpen={isSidebarOpen}
        onSidebarToggle={onSidebarToggle}
      />

      <div className="flex flex-1 min-h-0 overflow-hidden bg-inherit">
        <main
          className={`flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin] [&::-webkit-scrollbar]:w-3 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:rounded-full ${
            isDarkMode
              ? '[scrollbar-color:#64748b_#0f172a] [&::-webkit-scrollbar-track]:bg-slate-900/90 [&::-webkit-scrollbar-thumb]:bg-slate-500/90 [&::-webkit-scrollbar-thumb:hover]:bg-slate-400'
              : '[scrollbar-color:#94a3b8_#e2e8f0] [&::-webkit-scrollbar-track]:bg-slate-200 [&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-thumb:hover]:bg-slate-500'
          }`}
        >
          <div className={`p-6 md:p-8 flex flex-col gap-6 ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>
            <AutoCarousel images={banners} interval={3000} />

            <section>
              <div className="flex items-center gap-3 mb-6">
                <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Ongoing Events
                </h2>
              </div>

              {visibleEvents.length === 0 ? (
                <div className={`flex items-center justify-center py-10 rounded-2xl border-2 border-dashed ${
                  isDarkMode ? 'border-slate-700 text-slate-500' : 'border-gray-200 text-gray-400'
                }`}>
                  <p className="text-sm italic">No events match the selected filters.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleEvents.map((event) => {
                    const { eventDate, eventTime } = getEventDateParts(event.date);
                    return (
                    <UserSmallEventCard
                      key={event.id}
                      id={event.id}
                      title={event.title}
                      eventDate={eventDate}
                      eventTime={eventTime}
                      location={event.location}
                      imageUrl={event.imageUrl}
                      clubName={event.clubName || 'Community Event'}
                      visibility={event.visibility || 'Public'}
                      onClick={() => setSelectedEvent(event)}
                      onDelete={(id) => onEventDelete(id)}
                      onEdit={(id) => console.log('Edit', id)}
                    />
                  )})}
                </div>
              )}
            </section>
          </div>
        </main>

        <AdminRightPanel
          isDarkMode={isDarkMode}
          isMobileOpen={isRightPanelOpen}
          onClose={() => onRightPanelOpen(false)}
          filterInstitute={filterInstitute}
          filterClub={filterClub}
          filterCategory={filterCategory}
          onInstituteChange={setFilterInstitute}
          onClubChange={setFilterClub}
          onCategoryChange={setFilterCategory}
        />
      </div>

      {selectedEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          onClick={() => setSelectedEvent(null)}
        >
          <div onClick={(e) => e.stopPropagation()} className="mx-4 w-full max-w-3xl">
            <UserEventCard
              id={selectedEvent.id}
              title={selectedEvent.title}
              description={selectedEvent.description}
              date={selectedEvent.eventDate || selectedEvent.date}
              time={selectedEvent.eventTime}
              location={selectedEvent.location}
              clubName={selectedEvent.clubName}
              imageUrl={selectedEvent.imageUrl}
              field_name={selectedEvent.field_name}
              field_link={selectedEvent.field_link}
              onClose={() => setSelectedEvent(null)}
            />
          </div>
        </div>
      )}
    </>
  );
};

export default AdminEventsPage;
