import React, {useState} from "react";
import { useTheme } from "../../App";

export interface SponsorshipProps {
    id?: number;
    community_id?: number; // Optional now, since backend handles it
    title: string;
    description: string;
    category: string;
    location?: string;
    budget_required: number; 
    event_date: string; 
    event_time?: string;    
    deadline: string;
    contact_email: string; 
    event_reach?: string;   
    pdf_url?: string;      
    image_url?: string;
    is_active?: boolean;
    visibility: "Public" | "Private";
}

interface SponOppCardProps extends SponsorshipProps {
    onClick?: () => void;
}

const SponOppCard : React.FC <SponOppCardProps>= ({category,visibility,image_url,title,description,budget_required,deadline,event_reach,onClick}) => {
    const {isDarkMode} = useTheme();
    const formattedDeadline = deadline 
        ? new Date(deadline).toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
          })
        : "No deadline";
    
    //checks if it's an Unsplash link or a local file upload!
    const getFullImageUrl = (url?: string) => {
        // 1. Catch empty, undefined, or the literal string "null"
        if (!url || url === "null" || url === "undefined") {
            // Using a much more reliable fallback service!
            return "https://placehold.co/600x400/e2e8f0/475569?text=No+Image"; 
        }
        if (url.startsWith("http")) return url; // It's an Unsplash mock link
        return `http://localhost:5001${url}`;   // It's a local file upload
    };    
    return (
        <div className={`rounded-3xl shadow-sm border-2 border-gray-300 hover:border-[#4CAF50] flex flex-col 
            overflow-hidden hover:shadow-lg transition-all duration-75 hover:scale-[1.02]
        ${isDarkMode ? 'bg-slate-900 border-slate-700':'bg-white border-gray-200'} h-full`}> 
            <div className="relative w-full h-48 shrink-0">
                <img src={getFullImageUrl(image_url)} alt={title} className="w-full h-full object-cover"/>
                {/* Left Tag */}
                <div className={`absolute top-0 left-0 py-1 px-3 text-sm font-semibold rounded-br-lg
                    ${visibility === "Private" ? 'bg-gray-600': 'bg-green-600'}`}>
                    {visibility}
                </div>
                {/*Right Tag */}
                <div className="absolute top-0 right-0 py-1 px-3 text-sm font-semibold rounded-bl-lg text-[#04445F] bg-white/60"> {category}</div>
            </div>
            {/*Content Body */}
            <div className="p-5 flex-1 flex flex-col">
                <div className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-slate-200': 'text-slate-900'}`}> {title} </div>
                <p className={`text-sm mb-4 line-clamp-2 ${isDarkMode ? 'text-slate-300': 'text-slate-500'}`}>{description}</p>
                {/*Meta Details */}
                <div className="mt-4 space-y-1">
                <div className={`flex items-center font-medium ${isDarkMode ? 'text-slate-400': 'text-slate-700'}`}>₹{budget_required}</div>
                {/* Event Reach - Only shows if the user provided it */}
                    {event_reach && (
                        <div className={`flex items-center text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}> 
                            Reach: {event_reach}
                        </div>
                    )}
                <div className={`flex items-center text-sm ${isDarkMode ? 'text-slate-400': 'text-slate-500'}`}> Deadline: {formattedDeadline}</div>
                </div>
            </div>    

            {/*Send request button */}
            <div className={`flex justify-end mt-auto`}>
                <button 
                    onClick={onClick}
                    className={`text-sm font-semibold px-4 py-2 shadow-sm transition-colors border-gray-300
                    ${isDarkMode ? 'text-[#ffffff] bg-slate-500 hover:bg-[#4CAF50]': 'text-slate-200 bg-[#04445F] hover:bg-[#4CAF50]'}`}>
                    View Proposal
                </button>
            </div>
        </div>
    
    )
}

export default SponOppCard;
