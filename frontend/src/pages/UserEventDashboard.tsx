import React from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";
import UserEventCard, { UserEventCardProps } from "../components/UserEventCard";
import { useTheme } from "../App";


const mockEvents: UserEventCardProps[] = [
    {
        id: 1,
        title: "Christmas Carols 2025",
        description:
            "The Christmas Carols Event at IIT brings the campus together for a joyful evening of festive music. This year, Vocal Impact will perform a selection of classic and modern carols, filling the space with holiday spirit and harmony.",
        delegateBookLabel: "Delegate book",
        delegateBookUrl: "https://vertex25.app/register",
        date: "10 Dec",
        time: "6.00pm",
        location: "Java building, 10, Trelawney Pl, Colombo 04",
        clubName: "IIT Rotaract",
        clubLogo:
            "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoa16AXvFiBcZTG9TJYCoEdOnESsDN2UV1-Q&s",
        clubInstitution: "Informatics Institute of Technology",
        imageUrl:
            "https://images.unsplash.com/photo-1482517967863-00e15c9b44be?w=600&h=400&fit=crop",
    },
];

const UserEventDashboard: React.FC = () => {
    const { isDarkMode } = useTheme();

    return (
        <div
            className={`flex flex-col md:flex-row h-screen ${isDarkMode ? "text-slate-100 bg-slate-950" : "bg-[#F8F9FA]"
                }`}
        >
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <TopBar />
                <main className="flex-1 overflow-y-auto pt-6 px-6 md:px-10">
                    <h1
                        className={`text-base font-bold mb-6 ${isDarkMode ? "text-slate-100" : "text-[#04445F]"
                            }`}
                    >
                        Upcoming Events
                    </h1>

                    <div className="flex flex-col gap-6 pb-10">
                        {mockEvents.map((event) => (
                            <UserEventCard
                                key={event.id}
                                {...event}
                                onRegister={(id) => console.log("Register clicked for event", id)}
                            />
                        ))}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default UserEventDashboard;
