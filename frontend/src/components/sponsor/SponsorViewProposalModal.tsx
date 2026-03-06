import React from "react";
import { useTheme } from "../../App";
import { SponsorshipProps } from "../../components/sponsor/SponOppCard";
import { Calendar, PersonStanding } from "lucide-react";

interface ViewProposalModalProps {
  opportunity: SponsorshipProps;
  onClose: () => void;
}

const ViewProposalModal: React.FC<ViewProposalModalProps> = ({
  opportunity,
  onClose,
}) => {
  const { isDarkMode } = useTheme();

  // Helper to format dates nicely
  const formatDate = (dateString?: string) => {
    if (!dateString) return "TBD";
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // Helper to fix the local Express URLs
  const getFullUrl = (url?: string) => {
    if (!url || url === "null" || url === "undefined") {
      return undefined;
    }
    if (url.startsWith("http")) return url;
    return `http://localhost:5001${url}`;
  };

  return (
    // ADDED background overlay
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm cursor-pointer"
      onClick={onClose}
    >
      {/*  ADDED onClick={(e) => e.stopPropagation()} to the main modal box */}
      {/* Added cursor-default so the pointer goes away when hovering over the actual modal */}
      <div
        className={`relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl shadow-2xl flex flex-col cursor-default
                ${isDarkMode ? "bg-[#1f2937] text-gray-100" : "bg-white text-gray-900"}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button (Keep this just in case they prefer clicking it!) */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 bg-black/40 hover:bg-black/60 backdrop-blur-md rounded-full text-white transition-all"
        >
          ✕
        </button>

        {/* Header Image */}
        <div className="w-full h-72 bg-gray-200 relative">
          <img
            src={
              getFullUrl(opportunity.image_url) ||
              "https://via.placeholder.com/800x400?text=No+Cover+Image"
            }
            alt={opportunity.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#04445F]/90 via-black/40 to-transparent flex flex-col justify-end p-8">
            <div className="flex items-center gap-3 mb-3">
              <span className="px-4 py-1.5 bg-[#4EBE81] text-white text-xs font-black tracking-wider uppercase rounded-full shadow-lg">
                {opportunity.category}
              </span>
            </div>
            <h2 className="text-4xl font-extrabold text-white drop-shadow-md">
              {opportunity.title}
            </h2>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-8">
          {/* 3-Column Grid for Event Details */}
          <div
            className={`grid grid-cols-1 md:grid-cols-3 gap-6 p-6 mb-8 rounded-2xl border shadow-sm
                        ${isDarkMode ? "bg-slate-800/50 border-slate-700" : "bg-slate-50 border-slate-100"}`}
          >
            <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2">
              <div className="flex items-center gap-2 text-gray-500 mb-1">
                <Calendar size={18} />
                <p className="text-xs font-bold tracking-wider uppercase">
                  Event Date
                </p>
              </div>
              <p className="font-semibold text-lg">
                {formatDate(opportunity.event_date)}
              </p>
            </div>

            <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2 md:border-l md:border-gray-200 md:pl-6 dark:md:border-slate-700">
              <div className="flex items-center gap-2 text-gray-500 mb-1">
                <PersonStanding size={18} />
                <p className="text-xs font-bold tracking-wider uppercase">
                  Expected Reach
                </p>
              </div>
              <p className="font-semibold text-lg">
                {opportunity.event_reach || "Not specified"}
              </p>
            </div>

            <div className="flex flex-col items-center md:items-start text-center md:text-left gap-2 md:border-l md:border-gray-200 md:pl-6 dark:md:border-slate-700">
              <div className="flex items-center gap-2 text-[#065e84] mb-1">
                <p className="text-xs font-bold tracking-wider uppercase">
                  Required Budget
                </p>
              </div>
              <p className="font-extrabold text-2xl text-[#4EBE81]">
                LKR {opportunity.budget_required?.toLocaleString() || "0"}
              </p>
            </div>
          </div>

          {/* Description */}
          <div className="mb-8">
            <h3 className="text-2xl font-bold mb-4">About the Event</h3>
            <p
              className={`leading-relaxed whitespace-pre-wrap text-lg ${isDarkMode ? "text-gray-300" : "text-gray-600"}`}
            >
              {opportunity.description}
            </p>
          </div>

          {/* Footer Actions */}
          <div className="flex flex-col sm:flex-row items-center justify-end gap-4 mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
            {opportunity.pdf_url && (
              <a
                href={getFullUrl(opportunity.pdf_url)}
                target="_blank"
                rel="noreferrer"
                className={`w-full sm:w-auto px-8 py-3 rounded-full font-bold text-center border-2 transition-all
                                    ${isDarkMode ? "border-slate-600 hover:bg-slate-700 text-white" : "border-[#04445F] text-[#04445F] hover:bg-slate-50"}`}
              >
                View Proposal PDF
              </a>
            )}

            <button
              className="w-full sm:w-auto px-10 py-3 bg-[#04445F] hover:bg-[#4EBE81] text-white font-bold rounded-full transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              onClick={() => {
                // REPLACE THIS WITH YOUR AI LOGIC
                console.log("Triggering AI Agent for event:", opportunity.id);
              }}
            >
              Book Meeting with AI
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ViewProposalModal;
