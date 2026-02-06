import { useState } from "react";
import Button from "./Button";
import { useTheme } from "../App";

export interface CommunityProps {
    name: string;
    institution: string;
    logo: string;
    isMember: boolean;
    setView?: (view: string) => void;
    compact?:boolean;
    isActive?: boolean;
}

const CommunityCard: React.FC <CommunityProps>= ({
    name, 
    institution, 
    logo, 
    isMember, 
    setView, 
    isActive
}) => {

        const [showPopup, setshowPopup] = useState(false);
    
        const handleCardClick = () => {
            if (isMember && setView) { 
                if (name === "IEEE") setView('usercommunities2');
                else setView('home');
            } else {
                setshowPopup(true);
            }
        }
    
        const handleClosePopup = () => {
            setshowPopup(false);
        }
        const handleRedirectToJoin = () => {
        }
        const {isDarkMode} = useTheme();
        // if (compact) {
        //     return (
        //         <div 
        //             onClick={() => isMember && setView?.('usercommunities2')}
        //             className={"flex items-center gap-3 p-2 hover:bg-gray-50 rounded-lg cursor-pointer transition-colors ${isActive ? 'border-[#4CAF50] bg-green-50' : 'border-transparent hover:bg-gray-50'}"}
        //         >
        //             <img src={logo} alt={name} className="h-8 w-8 object-contain rounded-full" />
        //             <span className="font-semibold text-sm text-[#04445F]">{name}</span>
        //         </div>
        //     );
        // }
    return(
        <> {/**Ghost parent */}
        <div className={`p-4 shadow-sm border-2 border-gray-200 flex flex-col rounded-xl cursor-pointer hover:-translate-y-1 max-w-sm
        transition-transform duration-200 hover:border-[#4CAF50] ${isDarkMode ? 'bg-slate-900 border-slate-800 hover:border-slate-400' 
        : 'bg-white border-gray-200 hover:border-[#4CAF50]' }`}
            onClick={handleCardClick} >
            <div className="flex flex-col gap-3 mb-4">
                <img src = {logo} alt= {name} className="h-40 w-40 object-contain rounded-full self-center"/>
                <h3 className={`font-bold text-base text-center ${isDarkMode ? 'text-slate-100' : 'text-gray-900'}`}> {name} </h3>
                <p className={`text-sm text-center ${isDarkMode ? 'text-slate-400' : 'text-gray-600'}`}>{institution}</p>
            </div>
        </div>   
            {showPopup && (
                <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 transition-opacity"
                    onClick={handleClosePopup} >
                    <div className="rounded-2xl shadow-2xl p-7 bg-white max-w-md border border-gray-100"
                    onClick={(e) => e.stopPropagation()} >
                        <p className="text-center mb-6 text-gray-800"> You are not a member of {name} community</p>
                        <div className="flex gap-3 mt-2 w-full">
                            <Button
                            variant="primary"
                            className="flex-1 text-white border border-gray-300 font-medium text-sm py-2.5"
                            onClick={handleRedirectToJoin}
                            > Ask to Join
                            </Button>
                            <Button
                            variant="ghost"
                            className="flex-1 border border-gray-300 hover:bg-gray-200 bg-white font-medium text-sm py-2.5 text-gray-700"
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
export default CommunityCard;