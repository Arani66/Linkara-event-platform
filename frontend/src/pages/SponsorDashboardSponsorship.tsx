import React from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";
import SponOppCard, {SponsorshipProps} from "../components/SponOppCard";
import { useTheme } from "../App";
import Footer from "../components/Footer";
import Calendar from "../components/Calendar";
import Filter from "../components/Filter";

{/*Mock Data */}
const SponsorshipOpportunityCard  : SponsorshipProps[] = [{
    category: "Sports",
    visibility: "Private",
    image:"https://media.istockphoto.com/id/1355687112/photo/various-sport-equipment-gear.jpg?s=612x612&w=0&k=20&c=JOizKZg68gs_7lxjM3YLrngeS-7dGhBXL8b-wDBrYUE=",
    title: "IIT SportsMeet 2025",
    description: "Become the title sponsor of our Prestigious SportsMeet",
    budget: "$20,000 - $100,000",
    deadline: "June 15,2025",
    reach: "5,000+ attendees , 50K+ online"

},{ category: "Music",
    visibility: "Public",
    image:"https://media.istockphoto.com/id/624697742/photo/christmas-decorations-on-the-sheets-with-notes.jpg?s=612x612&w=0&k=20&c=Yoyul9EKaXpixVRWgiZvWON_d1LZmolft4ohb92SQEI=",
    title: "Christmas Carols ",
    description: "Become the sponsor of our annual Christmas Carols",
    budget: "$50,000 - $100,000",
    deadline: "June 15,2025",
    reach: "5,000+ attendees , 50K+ online"

},{ category: "Entertainment",
    visibility: "Public",
    image:"https://static.vecteezy.com/system/resources/thumbnails/038/468/784/small/ai-generated-valentines-day-is-approaching-and-we-are-sharing-valentine-ideas-free-photo.jpg",
    title: "Sally’s Manor",
    description: "Become the title sponsor of a night to remember",
    budget: "$50,000 - $100,000",
    deadline: "June 15,2025",
    reach: "5,000+ attendees , 50K+ online"

},{ category: "Sports",
    visibility: "Private",
    image:"https://media.istockphoto.com/id/1355687112/photo/various-sport-equipment-gear.jpg?s=612x612&w=0&k=20&c=JOizKZg68gs_7lxjM3YLrngeS-7dGhBXL8b-wDBrYUE=",
    title: "IIT SportsMeet 2025",
    description: "Become the title sponsor of our Prestigious SportsMeet",
    budget: "$20,000 - $100,000",
    deadline: "June 15,2025",
    reach: "5,000+ attendees , 50K+ online"

},{ category: "Entertainment",
    visibility: "Public",
    image:"https://static.vecteezy.com/system/resources/thumbnails/038/468/784/small/ai-generated-valentines-day-is-approaching-and-we-are-sharing-valentine-ideas-free-photo.jpg",
    title: "Sally’s Manor",
    description: "Become the title sponsor of a night to remember",
    budget: "$50,000 - $100,000",
    deadline: "June 15,2025",
    reach: "5,000+ attendees , 50K+ online"

}]

const SponsorshipDashboardSponsorship: React.FC = () => {
    const {isDarkMode} = useTheme();
    return(
        <div className={`flex flex-col md:flex-row h-screen ${isDarkMode ? ' bg-slate-950' : 'bg-[#F4F4F4]'}`}>
            <Sidebar/>
            <div className="flex-1 flex flex-col">
                <TopBar/>
                <main className="flex-1 overflow-y-auto pt-6">
                        
                        <h2 className={`flex-1 text-base font-bold mb-8 px-8 ${isDarkMode ?'text-slate-100':'text-[#04445F]'}`}> Sponsorship Opportunities </h2>
                        <div className="flex flex-col lg:flex-row mb-8 px-8">
                            <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8`}>
                                {SponsorshipOpportunityCard.map((card)=> (
                                    <SponOppCard
                                    key={card.title}
                                    category={card.category}
                                    visibility={card.visibility}
                                    image={card.image}
                                    title={card.title}
                                    description={card.description}
                                    budget={card.budget}
                                    deadline={card.deadline}
                                    reach={card.reach}
                                    />
                                ))}
                            </div>
                            <aside className="w-full lg:w-80 flex flex-col gap-6">
                            <Filter />
                            <div className={`p-4 rounded-xl ${isDarkMode ? 'bg-slate-900' : 'bg-white shadow-sm'}`}>
                                <Calendar />
                            </div>
                        </aside>
                    </div>
                        
                       <Footer/>
                </main>
                
            </div>
        </div>
    )
}
export default SponsorshipDashboardSponsorship