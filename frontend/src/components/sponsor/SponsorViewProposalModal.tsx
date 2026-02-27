import React from "react";
import { useTheme } from "../../App";
import { SponsorshipProps } from "../../components/sponsor/SponOppCard";

interface ViewProposalModalProps {
    opportunity: SponsorshipProps;
    onClose: () => void;
}

const ViewProposalModal: React.FC<ViewProposalModalProps> = ({ opportunity, onClose }) => {
    const { isDarkMode } = useTheme();

    // Helper to format dates nicely
    const formatDate = (dateString?: string) => {
        if (!dateString) return "TBD";
        return new Date(dateString).toLocaleDateString('en-GB', {
            day: 'numeric', month: 'long', year: 'numeric'
        });
    };
    //  Helper to fix the local Express URLs
    const getFullUrl = (url?: string) => {
        // Catch empty, undefined, or the literal string "null"
        if (!url || url === "null" || url === "undefined") {
            return undefined; // This lets your '||' fallback image take over!
        }
        if (url.startsWith("http")) return url;
        return `http://localhost:5001${url}`;
    };

    return (
        // Backdrop overlay
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            
            {/* Modal Container */}
            <div className={`relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl flex flex-col
                ${isDarkMode ? 'bg-slate-900 text-slate-200' : 'bg-white text-slate-800'}`}>
                
                {/* Close Button (X) */}
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 p-2 bg-black/20 hover:bg-black/40 rounded-full text-white transition-colors"
                >
                    ✕
                </button>

                {/* Header Image */}
                <div className="w-full h-64 bg-gray-200 relative">
                    <img 
                        src={getFullUrl(opportunity.image_url) || 'https://via.placeholder.com/800x400'} 
                        alt={opportunity.title} 
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute bottom-0 left-0 w-full bg-gradient-to-t from-black/80 to-transparent p-6">
                        <span className="px-3 py-1 bg-[#4EBE81] text-white text-sm font-bold rounded-full mb-2 inline-block">
                            {opportunity.category}
                        </span>
                        <h2 className="text-3xl font-bold text-white">{opportunity.title}</h2>
                    </div>
                </div>

                {/* Modal Body */}
                <div className="p-8">
                    
                    {/* Grid for Event Details */}
                    <div className={`grid grid-cols-2 gap-6 p-6 mb-8 rounded-2xl border 
                        ${isDarkMode ? 'bg-slate-800 border-slate-700' : 'bg-slate-50 border-slate-200'}`}>
                        
                        <div>
                            <p className="text-sm text-gray-500 font-semibold mb-1">EVENT DATE & TIME</p>
                            <p className="font-medium">{formatDate(opportunity.event_date)}</p>
                            <p className="font-medium text-gray-500">{opportunity.event_time || "Time TBD"}</p>
                        </div>
                        
                        <div>
                            <p className="text-sm text-gray-500 font-semibold mb-1">LOCATION</p>
                            <p className="font-medium">{opportunity.location}</p>
                        </div>

                        <div>
                            <p className="text-sm text-gray-500 font-semibold mb-1">EXPECTED REACH</p>
                            <p className="font-medium">{opportunity.event_reach || "Not specified"}</p>
                        </div>

                        <div>
                            <p className="text-sm text-[#065e84] font-bold mb-1">REQUIRED BUDGET</p>
                            <p className="font-bold text-xl text-[#4EBE81]">
                                LKR {opportunity.budget_required?.toLocaleString()}
                            </p>
                        </div>
                    </div>

                    {/* Description */}
                    <div className="mb-8">
                        <h3 className="text-xl font-bold mb-3 border-b pb-2 border-gray-200">About the Event</h3>
                        <p className="leading-relaxed whitespace-pre-wrap">
                            {opportunity.description}
                        </p>
                    </div>

                    {/* Footer Actions */}
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-8 pt-6 border-t border-gray-200">
                        <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">Contact:</span>
                            <a href={`mailto:${opportunity.contact_email}`} className="font-medium text-gray-400 hover:underline hover:text-[#4CAF50] transition-colors">
                                {opportunity.contact_email || "N/A"}
                            </a>
                        </div>
                        
                        <div className="flex gap-3 w-full sm:w-auto">
                            {/* Only show PDF button if a URL exists */}
                            {opportunity.pdf_url && (
                                <a 
                                    href={getFullUrl(opportunity.pdf_url)} 
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`px-6 py-3 rounded-xl font-semibold text-center border-2 transition-colors
                                        ${isDarkMode ? 'border-slate-600 hover:bg-slate-700' : 'border-[#04445F] text-[#04445F] hover:bg-slate-100'}`}
                                >
                                    View Proposal PDF
                                </a>
                            )}
                            
                            <button className="flex-1 sm:flex-none px-8 py-3 bg-[#04445F] hover:bg-[#4CAF50] text-white font-bold rounded-xl transition-colors shadow-md">
                                Sponsor This Event
                            </button>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default ViewProposalModal;