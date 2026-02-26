import React, {useEffect, useRef, useState} from "react";
import { useTheme } from "../../App";
import { MoreVertical } from "lucide-react";

export interface SponsorshipProps {
    id?: number;
    community_id?: number; 
    title: string;
    description: string;
    category: string;
    location?: string;
    budget_required: number; 
    event_date: string; 
    event_time?: string;    
    contact_email: string; 
    event_reach?: string;   
    pdf_url?: string;      
    image_url?: string;
    is_active?: boolean;
    visibility: "Public" | "Private";
}

// ✅ 1. Fixed: Only one interface here!
interface SponOppCardProps extends SponsorshipProps {
    onClick?: () => void;
    onEdit?: (id: number) => void;
    onDelete?: (id: number) => void;
}

// ✅ 2. Fixed: Added onEdit and onDelete to the brackets right here
const SponOppCard : React.FC <SponOppCardProps>= ({
    id,category,visibility,image_url,title,description,budget_required,
    event_date,event_reach,onClick, onEdit, onDelete
}) => {
    const {isDarkMode} = useTheme();
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setMenuOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const formattedDate = event_date 
        ? new Date(event_date).toLocaleDateString('en-GB', {
            day: 'numeric', month: 'short', year: 'numeric'
          })
        : "No date";
    
    const getFullImageUrl = (url?: string) => {
        if (!url || url === "null" || url === "undefined") {
            return "https://images.pexels.com/photos/1763075/pexels-photo-1763075.jpeg"; 
        }
        if (url.startsWith("http")) return url; 
        return `http://localhost:5001${url}`;  
    };    

    return (
        <div className={`rounded-3xl shadow-sm border-2 border-gray-300 hover:border-[#4CAF50] flex flex-col 
            overflow-hidden hover:shadow-lg transition-all duration-75 hover:scale-[1.02]
        ${isDarkMode ? 'bg-slate-900 border-slate-700':'bg-white border-gray-200'} h-full`}> 
            
            <div className="relative w-full h-40 shrink-0">
                <img src={getFullImageUrl(image_url)} alt={title} className="w-full h-full object-cover"/>
                
                <div className={`absolute top-0 left-0 py-1 px-3 text-sm font-semibold rounded-br-lg
                    ${visibility === "Private" ? 'bg-gray-600': 'bg-green-600'}`}>
                    {visibility}
                </div>
                
                <div className="absolute top-0 right-0 py-1 px-3 text-sm font-semibold rounded-bl-lg text-[#04445F] bg-white/60"> 
                    {category}
                </div>

                {/* Three Dot Menu */}
                {(onEdit || onDelete) && id && (
                    <div className="absolute bottom-3 right-3 z-10" ref={menuRef}>
                        <button
                            onClick={(e) => {
                                e.stopPropagation(); 
                                setMenuOpen((prev) => !prev);
                            }}
                            className={`p-2 rounded-full backdrop-blur-md transition-all ${
                                isDarkMode ? "bg-black/50 hover:bg-black/70 text-white" : "bg-white/70 hover:bg-white text-gray-800"
                            } shadow-lg`}
                        >
                            <MoreVertical className="h-5 w-5" />
                        </button>

                        {menuOpen && (
                            <div className={`absolute right-0 mt-2 w-32 rounded-lg border shadow-xl overflow-hidden
                                ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-white border-gray-200'}`}
                            >
                                {onEdit && (
                                    <button
                                        onClick={(e) => { e.stopPropagation(); onEdit(id); setMenuOpen(false); }}
                                        className={`w-full px-4 py-2.5 text-left text-sm font-medium transition-colors
                                            ${isDarkMode ? 'hover:bg-slate-700 text-slate-200' : 'hover:bg-slate-100 text-slate-800'}`}
                                    >
                                        Edit
                                    </button>
                                )}
                                {onDelete && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (window.confirm('Are you sure you want to delete this event?')) {
                                                onDelete(id);
                                            }
                                            setMenuOpen(false);
                                        }}
                                        className={`w-full px-4 py-2.5 text-left text-sm font-medium text-red-600 transition-colors
                                            ${isDarkMode ? "hover:bg-red-900/40" : "hover:bg-red-50"}`}
                                    >
                                        Delete
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
            
{/* ✅ PERFECTLY LOCKED CONTENT BODY */}
            <div className="p-5 flex-1 flex flex-col">
                
                {/* 1. Title: Strictly 1 line */}
                <div className={`text-xl font-bold mb-2 truncate ${isDarkMode ? 'text-slate-200': 'text-slate-900'}`} title={title}> 
                    {title} 
                </div>
                
                {/* 2. Description: Strictly 2 lines (h-10 ensures the space is always reserved) */}
                <p className={`text-sm mb-4 line-clamp-2 h-10 ${isDarkMode ? 'text-slate-300': 'text-slate-500'}`} title={description}>
                    {description}
                </p>
                
                {/* 3. Meta Details: Strictly 3 lines, even if data is missing! */}
                <div className="space-y-1 mb-4">
                    {/* Price: 1 line (h-5) */}
                    <div className={`flex items-center font-medium h-5 truncate ${isDarkMode ? 'text-slate-400': 'text-slate-700'}`}>
                        Rs.{budget_required.toLocaleString()}
                    </div>
                    
                    {/* Reach: 1 line (h-5). If empty, it still takes up space! */}
                    <div className={`flex items-center text-sm font-medium h-5 truncate ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}> 
                        {event_reach ? `Reach: ${event_reach}` : " "}
                    </div>
                    
                    {/* Date: 1 line (h-5) */}
                    <div className={`flex items-center text-sm h-5 truncate ${isDarkMode ? 'text-slate-400': 'text-slate-500'}`}> 
                        Date: {formattedDate}
                    </div>
                </div>

                {/* 4. Button: Pushed strictly to the bottom right corner */}
                <div className="mt-auto flex justify-end">
                    <button 
                        onClick={onClick}
                        className={`text-sm font-semibold px-4 py-2 rounded-xl shadow-sm transition-colors border-gray-300
                        ${isDarkMode ? 'text-[#ffffff] bg-slate-500 hover:bg-[#4CAF50]': 'text-slate-200 bg-[#04445F] hover:bg-[#4CAF50]'}`}>
                        View Proposal
                    </button>
                </div>
            </div>
        </div>
    )
}

export default SponOppCard;