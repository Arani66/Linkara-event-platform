import React from "react";
import { useTheme } from "../App";
import { X } from "lucide-react";

export interface UserEventCardProps {
    id: number;
    title: string;
    description?: string;
    delegateBookLabel?: string;
    delegateBookUrl?: string;
    field_name?: string;
    field_link?: string;
    date?: string;
    time?: string;
    location?: string;
    clubName?: string;
    clubLogo?: string;
    clubInstitution?: string;
    imageUrl?: string;
    onInterested?: (id: number) => void;
    onClose?: (id: number) => void;
    isInterested?: boolean;
     
}

const UserEventCard: React.FC<UserEventCardProps> = ({
    id,
    title,
    description,
    delegateBookLabel,
    delegateBookUrl,
    field_name,
    field_link,
    date,
    time,
    location,
    clubName,
    clubLogo,
    clubInstitution,
    imageUrl,
    onInterested,
    onClose,
    isInterested = false
}) => {
    const { isDarkMode } = useTheme();

    return (
        <div
            className={`relative flex flex-col sm:flex-row rounded-2xl overflow-hidden shadow-sm border transition-shadow hover:shadow-md ${isDarkMode
                    ? "bg-slate-900 border-slate-700"
                    : "bg-white border-gray-100"
                }`}
        >
            {/* Close Button */}
            {onClose && (
                <button
                    onClick={() => onClose(id)}
                    className={`absolute top-3 right-3 z-10 p-1.5 rounded-full transition-all ${
                        isDarkMode
                            ? "bg-slate-700 hover:bg-slate-600 text-slate-300"
                            : "bg-gray-100 hover:bg-gray-200 text-gray-500"
                    }`}
                >
                    <X size={14} />
                </button>
            )}

            {/* Left: Event Image */}
            {imageUrl && (
                <div className="sm:w-56 w-full flex-shrink-0">
                    <img
                        src={imageUrl}
                        alt={title}
                        className="w-full h-48 sm:h-full object-cover"
                    />
                </div>
            )}

            {/* Right: Content */}
            <div className="flex flex-col flex-1 p-5 gap-3">
                {/* Club Info */}
                <div className="flex items-center gap-2">
                    {clubLogo && (
                        <img
                            src={clubLogo}
                            alt={clubName}
                            className="w-8 h-8 rounded-full object-cover border border-gray-200"
                        />
                    )}
                    <div>
                        <p className={`text-xs font-semibold ${isDarkMode ? "text-slate-300" : "text-[#04445F]"}`}>
                            Event by <span className="font-bold">{clubName}</span>
                        </p>
                        {clubInstitution && (
                            <p className={`text-xs ${isDarkMode ? "text-slate-500" : "text-gray-400"}`}>
                                {clubInstitution}
                            </p>
                        )}
                    </div>
                </div>

                {/* Title */}
                <h2 className={`text-base font-bold leading-snug ${isDarkMode ? "text-white" : "text-[#04445F]"}`}>
                    {title}
                </h2>

                {/* Description */}
                {description && (
                    <p className={`text-sm leading-relaxed line-clamp-3 ${isDarkMode ? "text-slate-400" : "text-gray-500"}`}>
                        {description}
                    </p>
                )}

                {/* Delegate Book Link */}
                {delegateBookUrl && delegateBookLabel && (
                    <a
                        href={delegateBookUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-blue-500 hover:underline w-fit"
                    >
                        📄 {delegateBookLabel}
                    </a>
                )}

                {/* Event Registration Link */}
                {field_link && (
                    <a
                        href={field_link}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-blue-500 hover:underline w-fit flex items-center gap-1"
                    >
                        🔗 {field_name || field_link}
                    </a>
                )}

                {/* Meta */}
                <div className={`flex flex-wrap gap-x-4 gap-y-1 text-xs ${isDarkMode ? "text-slate-400" : "text-gray-500"}`}>
                    {date && <span className="flex items-center gap-1">🗓 {date}</span>}
                    {time && <span className="flex items-center gap-1">🕐 {time}</span>}
                    {location && <span className="flex items-center gap-1">📍 {location}</span>}
                    {clubName && <span className="flex items-center gap-1">🏛 {clubName}</span>}
                </div>

                {/* Interested Button */}
                {onInterested && (
                    <div className="mt-auto pt-2 flex items-center gap-3">
                        <button
                            onClick={() => {
                                onInterested(id);
                                if (isInterested && onClose) {
                                    onClose(id);
                                }
                            }}
                            className={`px-5 py-2 text-sm font-semibold rounded-lg transition-all ${
                                isInterested
                                    ? "bg-green-600 text-white hover:bg-red-500"
                                    : "bg-[#04445F] text-white hover:bg-[#033347]"
                            }`}
                        >
                            {isInterested ? "✓ Interested" : "I'm Interested"}
                        </button>

                        {isInterested && onClose && (
                            <button
                                onClick={() => onClose(id)}
                                className={`px-4 py-2 text-sm font-medium rounded-lg border transition-all ${
                                    isDarkMode
                                        ? "border-slate-600 text-slate-400 hover:bg-slate-700"
                                        : "border-gray-300 text-gray-500 hover:bg-gray-100"
                                }`}
                            >
                                Dismiss
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserEventCard;