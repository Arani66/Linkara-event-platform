import { Bookmark, Trash2 } from 'lucide-react';
import type { BookmarkedEvent } from '../../api/volunteerProfile.api';

interface VolunteerBookmarkedEventsProps {
  events: BookmarkedEvent[];
  onRemoveBookmark: (bookmarkId: number) => void;
  onShowMore: () => void;
}

const formatDate = (rawDate: string | null) => {
  if (!rawDate) return 'Date not set';
  const date = new Date(rawDate);
  if (Number.isNaN(date.getTime())) return rawDate;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

export default function VolunteerBookmarkedEvents({ events, onRemoveBookmark, onShowMore }: VolunteerBookmarkedEventsProps) {
  const previewEvents = events.slice(0, 3);

  return (
    <section className="mt-16">
      <h2 className="text-[#04445F] font-semibold text-2xl mb-6">Bookmarked Events</h2>

      <div className="space-y-4 max-w-3xl">
        {previewEvents.map((event) => (
          <article
            key={event.id}
            className="border border-[#1f6688] rounded-xl bg-slate-50 px-4 py-3 flex items-start justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 border border-green-600 rounded-md flex items-center justify-center text-green-600 mt-1">
                <Bookmark size={18} fill="currentColor" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wide">{event.title}</h3>
                <p className="text-sm text-slate-500 mt-1">{event.description}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <span className="text-xs text-green-600 mt-1 whitespace-nowrap">{formatDate(event.eventDate)}</span>
              <button
                type="button"
                onClick={() => onRemoveBookmark(event.id)}
                className="text-slate-400 hover:text-red-500"
                aria-label={`Remove ${event.title} bookmark`}
              >
                <Trash2 size={16} />
              </button>
            </div>
          </article>
        ))}
      </div>

      <button
        type="button"
        onClick={onShowMore}
        className="mt-8 rounded-full bg-[#04445F] hover:bg-[#03364d] text-white px-6 py-2 text-sm"
      >
        Show more
      </button>
    </section>
  );
}
