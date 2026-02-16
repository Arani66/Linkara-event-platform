import { useState } from "react";
import Button from "../Button";
import { useTheme } from "../../App";
import { useNavigate } from "react-router-dom";

export interface CommunityProps {
  name: string;
  institution: string;
  logo: string;
  isMember: boolean;
  compact?: boolean;
  isActive?: boolean;
}

const CommunityCard: React.FC<CommunityProps> = ({
  name,
  institution,
  logo,
  isMember,
  compact,
  isActive,
}) => {
  const [showPopup, setshowPopup] = useState(false);
  const navigate = useNavigate();

  const handleCardClick = () => {
    // 3. New Logic: Check member status first
    if (isMember) {
      // Direct navigation based on community name
      if (name === "IEEE") {
        navigate("/user/communities2");
      } else {
        navigate("/home");
      }
    } else {
      // If not a member, show the popup
      setshowPopup(true);
    }
  };

  const handleClosePopup = () => {
    setshowPopup(false);
  };
  const handleRedirectToJoin = () => {};
  const { isDarkMode } = useTheme();
  // THE COMPACT VIEW (Mobile "Chip" Style)
  if (compact) {
    return (
      <div
        onClick={handleCardClick}
        className={`flex items-center justify-center px-4 py-2 rounded-full cursor-pointer transition-all whitespace-nowrap border ${
          isDarkMode
            ? `bg-slate-800 border-slate-700 hover:bg-slate-700 ${isActive ? "ring-2 ring-blue-500" : ""}`
            : `bg-white border-gray-200 shadow-sm hover:bg-gray-50 ${isActive ? "ring-2 ring-[#04445F]" : ""}`
        }`}
      >
        <span
          className={`font-semibold text-sm ${isDarkMode ? "text-slate-200" : "text-[#04445F]"}`}
        >
          {name}
        </span>
      </div>
    );
  }
  return (
    <>
      {" "}
      {/**Ghost parent */}
      <div
        className={`p-4 shadow-sm border-2 border-gray-200 flex flex-col rounded-xl cursor-pointer hover:-translate-y-1 max-w-sm
        transition-transform duration-200 hover:border-[#4CAF50] ${
          isDarkMode
            ? "bg-slate-900 border-slate-800 hover:border-[#4CAF50]"
            : "bg-white border-gray-200 hover:border-[#4CAF50]"
        }`}
        onClick={handleCardClick}
      >
        <div className="flex flex-col gap-3 mb-4">
          <img
            src={logo}
            alt={name}
            className="h-40 w-40 object-contain rounded-full self-center"
          />
          <h3
            className={`font-bold text-base text-center ${isDarkMode ? "text-slate-100" : "text-gray-900"}`}
          >
            {" "}
            {name}{" "}
          </h3>
          <p
            className={`text-sm text-center ${isDarkMode ? "text-slate-400" : "text-gray-600"}`}
          >
            {institution}
          </p>
        </div>
      </div>
      {showPopup && (
        <div
          className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50 transition-opacity"
          onClick={handleClosePopup}
        >
          <div
            className="rounded-2xl shadow-2xl p-7 bg-white max-w-md border border-gray-100"
            onClick={(e) => e.stopPropagation()}
          >
            <p className="text-center mb-6 text-gray-800">
              {" "}
              You are not a member of {name} community
            </p>
            <div className="flex gap-3 mt-2 w-full">
              <Button
                variant="primary"
                className="flex-1 text-white border border-gray-300 font-medium text-sm py-2.5"
                onClick={handleRedirectToJoin}
              >
                {" "}
                Ask to Join
              </Button>
              <Button
                variant="ghost"
                className="flex-1 border border-gray-300 hover:bg-gray-200 bg-white font-medium text-sm py-2.5 text-gray-700"
                onClick={handleClosePopup}
              >
                {" "}
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
export default CommunityCard;
