import React from 'react';
import { motion } from 'framer-motion';
import { Calendar as CalendarIcon, Clock, MapPin, ExternalLink, X, MapPinOff } from 'lucide-react';
import { CalendarEventItem } from '../../api/calendarEvent.api';

interface CalendarEventModalProps {
    date: string;
    events: CalendarEventItem[];
    loading: boolean;
    onClose: () => void;
}

const CalendarEventModal: React.FC<CalendarEventModalProps> = ({ date, events, loading, onClose }) => {
    const formattedDate = new Date(date).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric'
    });

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={onClose}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />

            {/* Modal */}
            <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-lg overflow-hidden rounded-2xl bg-[#0B1120] text-gray-100 shadow-2xl border border-gray-800 flex flex-col max-h-[85vh]"
            >
                {/* Header */}
                <div className="sticky top-0 z-10 flex items-center justify-between border-b border-gray-800 bg-[#0B1120]/95 px-6 py-4 backdrop-blur">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <CalendarIcon size={20} className="text-[#5be23d]" />
                            {formattedDate}
                        </h2>
                    </div>
                    <button
                        onClick={onClose}
                        className="rounded-full p-2 text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-gray-800 scrollbar-track-transparent">
                    {loading ? (
                        <div className="flex flex-col items-center justify-center py-12">
                            <div className="h-8 w-8 animate-spin rounded-full border-2 border-t-[#5be23d] border-r-[#5be23d] border-b-transparent border-l-transparent" />
                            <p className="mt-4 text-sm text-gray-400">Loading events...</p>
                        </div>
                    ) : events.length === 0 ? (
                        <div className="flex flex-col items-center justify-center py-12 text-center">
                            <div className="mb-4 rounded-full bg-gray-800/50 p-4">
                                <CalendarIcon size={32} className="text-gray-500" />
                            </div>
                            <p className="text-lg font-medium text-gray-300">No events scheduled</p>
                            <p className="mt-1 text-sm text-gray-500">There are no events planned for this date.</p>
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {events.map((event) => (
                                <div
                                    key={event.id}
                                    className="group relative overflow-hidden rounded-xl border border-gray-800 bg-gray-900/50 p-5 transition-all hover:bg-gray-800/50"
                                >
                                    {/* Left accent bar matching color logic */}
                                    <div className={`absolute left-0 top-0 h-full w-1 ${event.is_own_event ? 'bg-blue-500' : 'bg-purple-500'}`} />

                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${event.is_own_event ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'}`}>
                                                    {event.is_own_event ? 'My Event' : event.creator_name}
                                                </span>
                                                {event.access_type && (
                                                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-gray-800 text-gray-400">
                                                        {event.access_type}
                                                    </span>
                                                )}
                                            </div>

                                            <h3 className="text-lg font-semibold text-white group-hover:text-[#5be23d] transition-colors">
                                                {event.eventName}
                                            </h3>

                                            <p className="mt-2 text-sm text-gray-400 line-clamp-2">
                                                {event.description}
                                            </p>

                                            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-gray-500">
                                                {event.eventTime && (
                                                    <div className="flex items-center gap-1.5 bg-gray-800/50 px-2.5 py-1.5 rounded-lg">
                                                        <Clock size={14} className="text-gray-400" />
                                                        {event.eventTime}
                                                    </div>
                                                )}
                                                {event.location ? (
                                                    <div className="flex items-center gap-1.5 bg-gray-800/50 px-2.5 py-1.5 rounded-lg">
                                                        <MapPin size={14} className="text-gray-400" />
                                                        <span className="truncate max-w-[150px]">{event.location}</span>
                                                    </div>
                                                ) : (
                                                    <div className="flex items-center gap-1.5 bg-gray-800/50 px-2.5 py-1.5 rounded-lg opacity-50">
                                                        <MapPinOff size={14} />
                                                        No Location
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default CalendarEventModal;
