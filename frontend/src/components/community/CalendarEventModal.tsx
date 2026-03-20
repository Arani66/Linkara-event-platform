import React from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, MapPin, ExternalLink, X, MapPinOff, Users } from 'lucide-react';
import { CalendarEventItem } from '../../api/calendarEvent.api';

interface MeetingItem {
  id: string;
  title: string;
  time: string;
  sponsor_name: string;
  meet_link?: string;
  status: string;
  isMeeting: true;
}

interface CalendarEventModalProps {
  date: string;
  events: (CalendarEventItem | MeetingItem)[];
  loading: boolean;
  onClose: () => void;
  isDarkMode?: boolean;
}

const isMeetingItem = (item: CalendarEventItem | MeetingItem): item is MeetingItem => {
  return (item as MeetingItem).isMeeting === true;
};

const CalendarEventModal: React.FC<CalendarEventModalProps> = ({ date, events, loading, onClose, isDarkMode = true }) => {
  const formattedDate = new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
  });

  const modalBg       = isDarkMode ? 'bg-[#0B1120]'      : 'bg-white';
  const modalBorder   = isDarkMode ? 'border-gray-800'    : 'border-gray-200';
  const headerBg      = isDarkMode ? 'bg-[#0B1120]/95'    : 'bg-white/95';
  const headerBorder  = isDarkMode ? 'border-gray-800'    : 'border-gray-200';
  const titleColor    = isDarkMode ? 'text-white'         : 'text-gray-900';
  const iconColor     = isDarkMode ? 'text-[#5be23d]'     : 'text-[#04445F]';
  const closeColor    = isDarkMode ? 'text-gray-400 hover:bg-gray-800 hover:text-white' : 'text-gray-500 hover:bg-gray-100 hover:text-gray-900';
  const emptyIconBg   = isDarkMode ? 'bg-gray-800/50'     : 'bg-gray-100';
  const emptyIcon     = isDarkMode ? 'text-gray-500'      : 'text-gray-400';
  const emptyTitle    = isDarkMode ? 'text-gray-300'      : 'text-gray-600';
  const emptySubtitle = isDarkMode ? 'text-gray-500'      : 'text-gray-400';
  const meetingCard   = isDarkMode ? 'border-blue-800/40 bg-blue-900/20 hover:bg-blue-800/30' : 'border-blue-200 bg-blue-50 hover:bg-blue-100';
  const meetingTitle  = isDarkMode ? 'text-white group-hover:text-blue-400'  : 'text-gray-900 group-hover:text-blue-600';
  const meetingMeta   = isDarkMode ? 'text-gray-400 bg-gray-800/50'          : 'text-gray-500 bg-gray-100';
  const eventCard     = isDarkMode ? 'border-gray-800 bg-gray-900/50 hover:bg-gray-800/50' : 'border-gray-200 bg-gray-50 hover:bg-gray-100';
  const eventTitle    = isDarkMode ? 'text-white group-hover:text-[#5be23d]' : 'text-gray-900 group-hover:text-[#04445F]';
  const eventDesc     = isDarkMode ? 'text-gray-400'  : 'text-gray-500';
  const eventMeta     = isDarkMode ? 'text-gray-500 bg-gray-800/50' : 'text-gray-400 bg-gray-100';
  const tagBg         = isDarkMode ? 'bg-gray-800 text-gray-400'    : 'bg-gray-200 text-gray-500';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <motion.div
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Modal */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className={`relative w-full max-w-lg overflow-hidden rounded-2xl shadow-2xl border flex flex-col max-h-[85vh] ${modalBg} ${modalBorder} ${isDarkMode ? 'text-gray-100' : 'text-gray-800'}`}
      >
        {/* Header */}
        <div className={`sticky top-0 z-10 flex items-center justify-between border-b px-6 py-4 backdrop-blur ${headerBg} ${headerBorder}`}>
          <h2 className={`text-xl font-bold flex items-center gap-2 ${titleColor}`}>
            <CalendarIcon size={20} className={iconColor} />
            {formattedDate}
          </h2>
          <button onClick={onClose} className={`rounded-full p-2 transition-colors ${closeColor}`}>
            <X size={20} />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12">
              <div className={`h-8 w-8 animate-spin rounded-full border-2 ${isDarkMode ? 'border-t-[#5be23d] border-r-[#5be23d]' : 'border-t-[#04445F] border-r-[#04445F]'} border-b-transparent border-l-transparent`} />
              <p className={`mt-4 text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>Loading events...</p>
            </div>
          ) : events.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className={`mb-4 rounded-full p-4 ${emptyIconBg}`}>
                <CalendarIcon size={32} className={emptyIcon} />
              </div>
              <p className={`text-lg font-medium ${emptyTitle}`}>No events scheduled</p>
              <p className={`mt-1 text-sm ${emptySubtitle}`}>There are no events planned for this date.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {events.map((item) => {

                // ✅ Meeting card
                if (isMeetingItem(item)) {
                  return (
                    <div key={item.id}
                      className={`group relative overflow-hidden rounded-xl border p-5 transition-all ${meetingCard}`}>
                      <div className="absolute left-0 top-0 h-full w-1 bg-blue-500" />
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500">
                              📅 Sponsorship Meeting
                            </span>
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                              item.status === 'confirmed' ? 'bg-green-500/10 text-green-500' :
                              item.status === 'cancelled' ? 'bg-red-500/10 text-red-500' :
                              'bg-amber-500/10 text-amber-500'
                            }`}>
                              {item.status?.toUpperCase()}
                            </span>
                          </div>
                          <h3 className={`text-lg font-semibold transition-colors ${meetingTitle}`}>
                            {item.title}
                          </h3>
                          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs font-medium">
                            <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${meetingMeta}`}>
                              <Clock size={14} /> {item.time}
                            </div>
                            <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${meetingMeta}`}>
                              <Users size={14} /> {item.sponsor_name}
                            </div>
                          </div>
                          {/* ✅ Fixed: stopPropagation + z-10 to make link clickable */}
                          {item.meet_link && (
                            <a
                              href={item.meet_link}
                              target="_blank"
                              rel="noreferrer"
                              onClick={e => e.stopPropagation()}
                              className="mt-3 relative z-10 inline-flex items-center gap-1.5 text-xs font-bold text-blue-500 hover:text-blue-400 hover:underline cursor-pointer"
                            >
                              <ExternalLink size={12} /> Join Meeting
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                }

                // ✅ Regular event card
                const event = item as CalendarEventItem;
                let statusColor = 'bg-blue-500';
                let statusTextColor = isDarkMode ? 'text-blue-400' : 'text-blue-600';
                let statusBgColor = 'bg-blue-500/10';
                let statusText = 'New / Upcoming';

                const d = new Date(event.eventDate.split('T')[0] + 'T00:00:00');
                const today = new Date();
                today.setHours(0, 0, 0, 0);

                if (d.getTime() < today.getTime()) {
                  statusColor = 'bg-red-500';
                  statusTextColor = isDarkMode ? 'text-red-400' : 'text-red-600';
                  statusBgColor = 'bg-red-500/10';
                  statusText = 'Finished';
                } else if (d.getTime() === today.getTime()) {
                  statusColor = 'bg-green-500';
                  statusTextColor = isDarkMode ? 'text-green-400' : 'text-green-600';
                  statusBgColor = 'bg-green-500/10';
                  statusText = 'In Process';
                }

                return (
                  <div key={event.id}
                    className={`group relative overflow-hidden rounded-xl border p-5 transition-all ${eventCard}`}>
                    <div className={`absolute left-0 top-0 h-full w-1 ${statusColor}`} />
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                            event.is_own_event ? 'bg-yellow-500/10 text-yellow-500' : 'bg-purple-500/10 text-purple-500'
                          }`}>
                            {event.is_own_event ? 'My Event' : event.creator_name}
                          </span>
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${statusBgColor} ${statusTextColor}`}>
                            {statusText}
                          </span>
                          {event.access_type && (
                            <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${tagBg}`}>
                              {event.access_type}
                            </span>
                          )}
                        </div>
                        <h3 className={`text-lg font-semibold transition-colors ${eventTitle}`}>
                          {event.eventName}
                        </h3>
                        <p className={`mt-2 text-sm line-clamp-2 ${eventDesc}`}>
                          {event.description}
                        </p>
                        <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium">
                          {event.eventTime && (
                            <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${eventMeta}`}>
                              <Clock size={14} /> {event.eventTime}
                            </div>
                          )}
                          {event.location ? (
                            <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg ${eventMeta}`}>
                              <MapPin size={14} />
                              <span className="truncate max-w-[150px]">{event.location}</span>
                            </div>
                          ) : (
                            <div className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg opacity-50 ${eventMeta}`}>
                              <MapPinOff size={14} /> No Location
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default CalendarEventModal;