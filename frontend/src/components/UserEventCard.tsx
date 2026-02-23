import React from "react";
import { useTheme } from "../App";

export interface UserEventCardProps {
    id: number;
    title: string;
    description?: string;
    delegateBookLabel?: string;
    delegateBookUrl?: string;
    date?: string;
    time?: string;
    location?: string;
    clubName?: string;
    clubLogo?: string;
    clubInstitution?: string;
    imageUrl?: string;
    onRegister?: (id: number) => void;
}

const UserEventCard: React.FC<UserEventCardProps> = ({
    id,
    title,
    description,
    delegateBookLabel,
    delegateBookUrl,
    date,
    time,
    location,
    clubName,
    clubLogo,
    clubInstitution,
    imageUrl,
    onRegister,
}) => {
    const { isDarkMode } = useTheme();

    return (
        <div
            className={`flex flex-col sm:flex-row rounded-2xl overflow-hidden shadow-sm border transition-shadow hover:shadow-md ${isDarkMode
                    ? "bg-slate-900 border-slate-700"
                    : "bg-white border-gray-100"
                }`}
        >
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
                        <p
                            className={`text-xs font-semibold ${isDarkMode ? "text-slate-300" : "text-[#04445F]"
                                }`}
                        >
                            Event by{" "}
                            <span className="font-bold">{clubName}</span>
                        </p>
                        {clubInstitution && (
                            <p
                                className={`text-xs ${isDarkMode ? "text-slate-500" : "text-gray-400"
                                    }`}
                            >
                                {clubInstitution}
                            </p>
                        )}
                    </div>
                </div>

                {/* Title */}
                <h2
                    className={`text-base font-bold leading-snug ${isDarkMode ? "text-white" : "text-[#04445F]"
                        }`}
                >
                    {title}
                </h2>

                {/* Description */}
                {description && (
                    <p
                        className={`text-sm leading-relaxed line-clamp-3 ${isDarkMode ? "text-slate-400" : "text-gray-500"
                            }`}
                    >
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

                {/* Meta: date / time / location / club */}
                <div
                    className={`flex flex-wrap gap-x-4 gap-y-1 text-xs ${isDarkMode ? "text-slate-400" : "text-gray-500"
                        }`}
                >
                    {date && (
                        <span className="flex items-center gap-1">
                            🗓 {date}
                        </span>
                    )}
                    {time && (
                        <span className="flex items-center gap-1">
                            🕐 {time}
                        </span>
                    )}
                    {location && (
                        <span className="flex items-center gap-1">
                            📍 {location}
                        </span>
                    )}
                    {clubName && (
                        <span className="flex items-center gap-1">
                            🏛 {clubName}
                        </span>
                    )}
                </div>

                {/* Register Button */}
                {onRegister && (
                    <div className="mt-auto pt-2">
                        <button
                            onClick={() => onRegister(id)}
                            className="px-5 py-2 text-sm font-semibold rounded-lg bg-[#04445F] text-white hover:bg-[#033347] transition"
                        >
                            Register
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default UserEventCard;
