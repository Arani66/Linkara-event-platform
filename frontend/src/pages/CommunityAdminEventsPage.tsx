import React from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";
import Calendar from "../components/Calendar";
import EventCard from "../components/EventCard";
import Footer from "../components/Footer";

const OngoingEvents = [
    { id: 1,
    title: "IIT Sportsmeet 2025",
    description: "Join us for annual track and field events.",
    category: "Sports" ,
    location: "Park Grounds",
    eventDate: "Dec 10",
    eventTime: "1.00pm",
    imageUrl: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&auto=format&fit=crop&q=60",
    clubName: "Sports Union IIT",},

    { id: 2,
    title: "Christmas Carols",
    description: "Celebrate the season with our university choir.",
    category: "Music" ,
    location: "Java Building",
    eventDate: "Dec 20",
    eventTime: "4.00pm",
    imageUrl: "https://images.unsplash.com/photo-1512389142860-9c449e58a543?w=500&auto=format&fit=crop&q=60",
    clubName: "IIT Rotaract Club",},

    { id: 3,
    title: "Sally's manor 2025",
    description: "Join us for horror filled experince and snacks.",
    category: "Entertainment" ,
    location: "Park Grounds",
    eventDate: "Dec 10",
    eventTime: "1.00pm",
    imageUrl: "https://plus.unsplash.com/premium_photo-1694199668273-4e8a4a501737?fm=jpg&q=60&w=3000&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MXx8aG9ycm9yfGVufDB8fDB8fHww",
    clubName: "IIT Rotaract Club",}
]

const PastEvents = [
        { id: 1,
    title: "AI & Future Tech Summit",
    description: "Join us for annual track and Join industry leaders to discuss the future of artificial intelligence in Sri Lanka.",
    category: "Technology" ,
    location: "GP Main Auditorium",
    eventDate: "Jun 10 2026",
    eventTime: "9.00am",
    imageUrl: "https://static.vecteezy.com/system/resources/thumbnails/040/878/036/small/ai-generated-word-ai-artificial-intelligence-circuit-board-with-blue-and-orange-glow-photo.jpg",
    clubName: "IEEE CS Club IIT",},

    { id: 2,
    title: "Hackathon: Code Red",
    description: "Hackathon: Code Red.",
    category: "Technology" ,
    location: "SP Level 2",
    eventDate: "Dec 10",
    eventTime: "5.00pm",
    imageUrl: "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=500&auto=format&fit=crop&q=60",
    clubName: "IEEE CS CLub IIT",}
]

const CommunityAdminEventsPage : React.FC = () => {
    return (
        <div className="flex h-screen bg-[#F8F9FA] overflow-hidden"> 
            <Sidebar/>
            <div className="flex-1 flex flex-col h-full overflow-hidden">
                <TopBar/>
                <main className="flex-1 overflow-y-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 p-8">
                        <div className="lg:col-span-3 space-y-8">
                            {/*Ongoing Events*/}
                            <h2 className="text-xl font-bold text-[#04445F] mb-4">Ongoing Events</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {OngoingEvents.map((event)=>(
                                    <EventCard
                                    key={event.id}
                                    id={event.id}
                                    title={event.title}
                                    category={event.category}
                                    eventDate={event.eventDate}
                                    eventTime={event.eventTime}
                                    location={event.location}
                                    imageUrl={event.imageUrl}
                                    clubName={event.clubName}    
                                    description={event.description} 
                                    />    
                                ))}
                            </div>
                            {/*Past Events*/}
                            <h2 className="text-xl font-bold text-[#04445F] mb-4">Past Events</h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                {PastEvents.map((event)=>(
                                    <EventCard
                                    key={event.id}
                                    id={event.id}
                                    title={event.title}
                                    category={event.category}
                                    eventDate={event.eventDate}
                                    eventTime={event.eventTime}
                                    location={event.location}
                                    imageUrl={event.imageUrl}
                                    clubName={event.clubName}
                                    description={event.description}
                                    />
                                ))}
                            </div>
                        </div>
                        {/*Right Section */}
                        <div className="hidden lg:flex flex-col gap-8">
                            <div className="bg-white p-6 rounded-xl shadow-sm border border-green-700 flex flex-col items-center justify-center text-center">
                                <img src = "https://ieee.iit.ac.lk/wp-content/uploads/2022/08/iit-ieee-blue.png"
                                alt = "IIT IEEE logo"
                                className="w-3/4 h-auto mb-6"
                                />
                            </div>
                            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                                <Calendar/>
                            </div>
                        </div>
                    </div>
                    <Footer role = "communityadmin"/>
                </main>
            </div>
        </div>
    )
}
export default CommunityAdminEventsPage;
