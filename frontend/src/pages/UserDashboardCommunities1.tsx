import React, {useState} from "react";
import Sidebar from "../components/Sidebar";
import TopBar from "../components/Topbar";
import Button from "../components/Button";
import { useNavigate } from "react-router-dom";

interface CommunityProps {
    name: string;
    institution: string;
    logo: string;
    isMember: boolean;
    path?: string;
}

{/*Mock Data */}
const myCommunities : CommunityProps[] = [{
    name: "IEEE",
    institution: "Informatics Institute of Technology",
    logo: "https://upload.wikimedia.org/wikipedia/commons/5/56/Ieee_blue.jpg",
    isMember: true,
    path: "/admin-events"
},{
    name: "Rotaract",
    institution: "Informatics Institute of Technology",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoa16AXvFiBcZTG9TJYCoEdOnESsDN2UV1-Q&s",
    isMember: true,
    path: "/footer"
}]

const suggestedCommunities : CommunityProps[] = [{
    name: "Toastmasters",
    institution: "Informatics Institute of Technology",
    logo: "https://apiit.lk/wp-content/uploads/2024/02/302049915_499362005526900_374590494539617144_n.jpg",
    isMember: false
},{
    name: "Mozilla",
    institution: "Informatics Institute of Technology",
    logo: "https://avatars.githubusercontent.com/u/32569402?s=280&v=4",
    isMember: false
},{
    name: "Leo Club",
    institution: "Informatics Institute of Technology",
    logo: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQ_lsDvmDgs3hoBdm_F7fncsCU57pHn9fYv3w&s",
    isMember: false
}
]

{/*Community card Component */}
const CommunityCard: React.FC<CommunityProps> = ({name, institution, logo, isMember, path}) => {

    const navigate = useNavigate()
    const [showPopup, setshowPopup] = useState(false);

    const handleCardClick = () => {
        if (isMember) {
            navigate(path || "/");
        }else {
            setshowPopup(true);
        }
    }

    const handleClosePopup = () => {
        setshowPopup(false);
    }
    const handleRedirectToJoin = () => {

    }

    return(
        <> {/**Ghost parent */}
        <div className="bg-white p-4 shadow-sm border-2 border-gray-200 flex flex-col rounded-xl cursor-pointer hover:-translate-y-1 transition-transform duration-200 hover:border-[#4CAF50]"
            onClick={handleCardClick} >
            <div className="flex flex-col gap-3 mb-4">
                <img src = {logo} alt= {name} className="h-40 w-40 object-contain rounded-full self-center"/>
                <h3 className="font-bold text-lg"> {name} </h3>
                <p className="text-sm">{institution}</p>
            </div>
        </div>   
            {showPopup && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 transition-opacity"
                    onClick={handleClosePopup} >
                    <div className="rounded-2xl shadow-2xl p-7 bg-white max-w-md border border-gray-100"
                    onClick={(e) => e.stopPropagation()} >
                        <p className="text-center mb-6"> You are not a member of {name} community</p>
                        <div className="flex gap-3 mt-2 w-full">
                            <Button
                            variant="primary"
                            className="flex-1 text-white border border-gray-300 font-medium text-sm py-2.5"
                            onClick={handleRedirectToJoin}
                            > Ask to Join
                            </Button>
                            <Button
                            variant="ghost"
                            className="flex-1 border border-gray-300 hover:bg-gray-200 bg-white font-medium text-sm py-2.5"
                            onClick={handleClosePopup}
                            > Cancel
                            </Button>
                        </div>
                    </div>
                </div>
            )}   
    </>  
    )
}

const UserDashboardCommunities1 : React.FC = () => {
    return (
        <div className="flex flex-col md:flex-row h-screen bg-[#F8F9FA]">
            <Sidebar/>
            <div className="flex-1 flex flex-col">
                <TopBar/>
                    <main className="flex-1 overflow-y-auto p-6">
                        <div className="mb-8">
                            <h2 className="text-base font-bold mb-4 text-[#04445F]"> My Communities </h2>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8">
                            {myCommunities.map ((card) =>(
                            <CommunityCard
                            name ={card.name}
                            institution = {card.institution}
                            logo = {card.logo}
                            isMember = {card.isMember}
                            path= {card.path}
                            />
                        ))}
                            </div>
                        </div>
                        <div className="mb-8">
                            <div className="text-base font-bold mb-4 text-[#04445F]"> Suggested for you</div>
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-8">
                            {suggestedCommunities.map((card) => (
                            <CommunityCard
                            name ={card.name}
                            institution = {card.institution}
                            logo = {card.logo}
                            isMember = {card.isMember}
                            />
                        ))}
                            </div>
                        </div>
                    </main>
            </div>
        </div>
    )
}
export default UserDashboardCommunities1;