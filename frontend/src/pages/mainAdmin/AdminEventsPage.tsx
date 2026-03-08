import React, { useState } from 'react';
import AdminTopbar from '../../components/mainAdmin/AdminTopbar';
import AdminRightPanel from '../../components/mainAdmin/AdminRightPanel';
import EventCard from '../../components/mainAdmin/EventCard';
import { useTheme } from '../../App';

interface Event {
  id: number;
  title: string;
  date: string;
  location: string;
  imageUrl: string;
  category: string;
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
}) => {
  const { isDarkMode } = useTheme();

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
        notifications={notifications}
        onNotificationClick={onNotificationClick}
      />

      <div className="flex flex-1 overflow-hidden bg-inherit">
        <main className="flex-1 overflow-y-auto">
          <div className="p-8">
            <div className="space-y-8">
              <div>
                <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-slate-100' : 'text-[#04445F]'}`}>Ongoing Events</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredEvents.slice(0, 3).map((event) => (
                    <EventCard
                      key={event.id}
                      id={event.id}
                      title={event.title}
                      eventDate={event.date}
                      location={event.location}
                      imageUrl={event.imageUrl}
                      category={event.category}
                      onDelete={(id) => onEventDelete(id)}
                      onEdit={(id) => console.log('Edit', id)}
                      onHide={(id) => console.log('Hide', id)}
                    />
                  ))}
                </div>
              </div>

              <div>
                <h3 className={`text-xl font-bold mb-4 ${isDarkMode ? 'text-slate-100' : 'text-[#04445F]'}`}>Past Events</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredEvents.slice(3).map((event) => (
                    <EventCard
                      key={event.id}
                      id={event.id}
                      title={event.title}
                      eventDate={event.date}
                      location={event.location}
                      imageUrl={event.imageUrl}
                      category={event.category}
                      onDelete={(id) => onEventDelete(id)}
                      onEdit={(id) => console.log('Edit', id)}
                      onHide={(id) => console.log('Hide', id)}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>

        <AdminRightPanel
          isDarkMode={isDarkMode}
          isMobileOpen={isRightPanelOpen}
          onClose={() => onRightPanelOpen(false)}
        />
      </div>
    </>
  );
};

export default AdminEventsPage;
