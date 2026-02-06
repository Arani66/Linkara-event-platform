// Middle section of the Communities tab
import React from "react";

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
    onBack: () => void;
}
const CommunityFeedPosts: React.FC <FeedListProps> = ({posts, onBack }) => {
    return(
        <div className="flex-1 flex flex-col overflow-y-auto p-6">
        {posts.map((feed, index)=>(
            <div key = {index} className="bg-white rounded-xl shadow-sm max-w-xl mx-auto mb-4 shadow-md"> 
                <img src={feed.image} alt={feed.title} className="w-full h-60 rounded-t-xl"/>
                <div className="p-6 flex flex-col gap-2"> 
                    {feed.countdown && <p className="text-sm mb-2 font-bold text-blue-600">{feed.countdown}</p>}
                    <h2 className="text-xl text-gray-900 font-bold mb-3">{feed.title}</h2>
                    <div className="text-gray-600 text-sm mb-4 text-justify leading-relaxed"> {feed.description}</div>
                    {feed.link && 
                        <p className="text-sm mb-4">
                            <a href={feed.link.split(":")[1]} className="text-blue-500 hover:underline">{feed.link}</a>
                        </p>}
                    <div className="flex flex-wrap gap-3"> 
                        {feed.hastags?.map((tag)=> (
                            <div key={tag} className="text-gray-400 text-sm">{tag}</div>
                        ))}
                    </div>
                </div>
            </div>
        ))}
                <button 
            onClick= {onBack}
            className="mb-6 text-[#04445F] font-bold flex items-center hover:underline">
            ← Back to Communities
        </button>
    </div>
    )
}

export default CommunityFeedPosts;