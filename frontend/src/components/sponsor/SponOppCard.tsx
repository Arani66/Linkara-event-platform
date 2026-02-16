import React, {useState} from "react";
import { useTheme } from "../../App";
import Button from "../Button";

export interface SponsorshipProps {
    category: string;
    visibility: string;
    image: string;
    title: string;
    description: string;
    budget: string;
    deadline?: string;
    reach?: string;
}

const SponOppCard : React.FC <SponsorshipProps>= ({category,visibility,image,title,description,budget,deadline,reach}) => {
    const {isDarkMode} = useTheme();
    return (
        <div className={`rounded-3xl shadow-sm border-2 border-gray-300 hover:border-[#4CAF50] flex flex-col 
            overflow-hidden hover:shadow-lg transition-all duration-75 hover:scale-[1.02]
        ${isDarkMode ? 'bg-slate-900 border-slate-700':'bg-white border-gray-200'} h-full`}> 
            <div className="relative w-full">
                <img src={image} alt={title} className="w-full h-full"/>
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
                <p className={`text-sm mb-4 ${isDarkMode ? 'text-slate-300': 'text-slate-500'}`}>{description}</p>
                {/*Meta Details */}
                <div className="mt-4 space-y-1">
                <div className={`flex items-center font-medium ${isDarkMode ? 'text-slate-400': 'text-slate-700'}`}>{budget}</div>
                <div className={`flex items-center text-sm ${isDarkMode ? 'text-slate-400': 'text-slate-500'}`}> {deadline}</div>
                <div className={`flex items-start text-sm ${isDarkMode ? 'text-slate-400': 'text-slate-500'}`}>{reach}</div>
                </div>
            </div>    

            {/*Send request button */}
            <div className={`flex justify-end mt-auto`}>
                <button className={`text-sm font-semibold px-4 py-2 shadow-sm transition-colors border-gray-300
                    ${isDarkMode ? 'text-[#ffffff] bg-slate-500 hover:bg-[#4CAF50]': 'text-slate-200 bg-[#04445F] hover:bg-[#4CAF50]'}`}>
                    View Proposal
                </button>
            </div>
        </div>
    
    )
}

export default SponOppCard;
