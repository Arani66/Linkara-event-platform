// Middle section of the Communities tab
import React from "react";
import { useTheme } from "../../App";
import { useNavigate } from "react-router-dom";

export interface CommunityFeedProps {
    title: string;
    description: string;
    date?: string;
    time?: string;
    sponsor?: string;
    countdown?: string;
    link? : string;
    hastags? : string[];
    image: string;
}

interface FeedListProps {
    posts: CommunityFeedProps[];
}
const CommunityFeedPosts: React.FC <FeedListProps> = ({posts}) => {
    const {isDarkMode} = useTheme();
    const navigate = useNavigate();
    const onBack = () => {navigate("/user/communities");
    }
    return(
        <div className={`flex-1 flex flex-col overflow-y-auto p-6 transition-colors duration-100 ${isDarkMode 
                ? 'bg-slate-950' : 'bg-[#F8F9FA]'
            }`}>
        {posts.map((feed, index)=>(
            <div key = {index} className={`rounded-xl max-w-xl mx-auto mb-4 ${isDarkMode 
                        ? 'bg-slate-900 shadow-none border border-slate-800' 
                        : 'bg-white shadow-sm'                                
                    }`}> 
                <img src={feed.image} alt={feed.title} className="w-full h-60 rounded-t-xl"/>
                <div className="p-6 flex flex-col gap-2"> 
                    {feed.countdown && <p className="text-sm mb-2 font-bold text-blue-600">{feed.countdown}</p>}
                    <h2 className={`text-xl font-bold mb-3 ${isDarkMode ? 'text-slate-100' : 'text-gray-900'}`}>{feed.title}</h2>
                    <div className={`text-sm mb-4 text-justify leading-relaxed 
                        ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}> {feed.description}</div>
                    {feed.link && 
                        <p className="text-sm mb-4">
                            <a href={feed.link.split(":")[1]} className="text-blue-500 hover:underline">{feed.link}</a>
                        </p>}
                    <div className="flex flex-wrap gap-3"> 
                        {feed.hastags?.map((tag)=> (
                            <div key={tag} className={`text-sm ${isDarkMode ? 'text-slate-500' : 'text-gray-400'}`}>{tag}</div>
                        ))}
                    </div>
                </div>
            </div>
        ))}
        <button 
            onClick= {onBack}
            className={`mt-4 mb-6 font-bold flex items-center hover:underline ${isDarkMode? 'text-slate-300': 'text-[#04445F]'}`}>
            ← Back to Communities
        </button>
    </div>
    )
}

export default CommunityFeedPosts;