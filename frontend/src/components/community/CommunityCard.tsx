import { useState, useEffect } from "react";
import Button from "../Button";
import { useTheme } from "../../App";
import { useNavigate } from "react-router-dom";

export interface CommunityProps {
  id: number;
  name: string;
  institution: string;
  logo: string;
  isMember: boolean;
  compact?: boolean;
  isActive?: boolean;
}

const CommunityCard: React.FC<CommunityProps> = ({
  id,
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
    if (isMember) {
      //  We pass the specific community ID and Name behind the scenes!
      navigate("/user/communities2", {
        state: { activeCommunityId: id, activeCommunityName: name },
      });
    } else {
      // If not a member, show the popup
      setshowPopup(true);
    }
  };

  const handleClosePopup = () => {
    setshowPopup(false);
  };

  const [isJoining, setIsJoining] = useState(false);
  const [requestStatus, setRequestStatus] = useState<"idle" | "pending">(
    "idle",
  );

  //  Check if user already requested to join on load ---
  useEffect(() => {
    // We only need to check if they aren't already a member
    if (!isMember) {
      const checkPendingStatus = async () => {
        try {
          const response = await fetch(`/api/join-requests/check/${id}`, {
            headers: {
              Authorization: `Bearer ${localStorage.getItem("token")}`,
            },
          });
          const data = await response.json();

          // If the backend says they have a pending request, update the UI!
          if (data.success && data.data.has_pending) {
            setRequestStatus("pending");
          }
        } catch (error) {
          console.error("Failed to check pending status", error);
        }
      };

      checkPendingStatus();
    }
  }, [id, isMember]);

  const handleRequestToJoin = async (communityId: number) => {
    setIsJoining(true); // Start loading (disables button)

    try {
      const response = await fetch("/api/join-requests", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token")}`, // Send the user's token
        },
        body: JSON.stringify({ community_id: communityId }),
      });

      const data = await response.json();

      if (!response.ok) {
        // If the backend sends an error (like "You already requested"), throw it
        throw new Error(data.error || "Failed to send request");
      }

      alert("Join request sent successfully!");
      setRequestStatus("pending"); // Update UI so the button says "Pending..."
      setshowPopup(false); 
    } catch (error: any) {

      console.error("Failed to request to join:", error);
      alert(error.message);
    } finally {
      setIsJoining(false); // 4. Turn off loading state no matter what happens
    }
  };

  const handleCancelRequest = async (communityId: number) => {
    setIsJoining(true); // Re-using this state to disable the button while loading

    try {
      const response = await fetch(`/api/join-requests/cancel/${communityId}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to cancel request");
      }

      // Success! Reset the UI back to normal
      alert("Join request cancelled.");
      setRequestStatus("idle"); 
      setshowPopup(false); 
    } catch (error: any) {
      console.error("Failed to cancel request:", error);
      alert(error.message);
    } finally {
      setIsJoining(false); 
    }
  };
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
      {/* 1. CONDITIONAL RENDER: Compact vs Normal View */}
      {compact ? (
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
      ) : (
        // NORMAL CARD VIEW
        <div
          className={`p-4 shadow-sm border-2 flex flex-col rounded-xl cursor-pointer hover:-translate-y-1 max-w-sm transition-transform duration-200 hover:border-[#4CAF50] ${
            isDarkMode
              ? "bg-slate-900 border-slate-800"
              : "bg-white border-gray-200"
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
      )}
      {/* THE POPUP */}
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
              {/* If pending, show the Cancel button. If idle, show the Join button. */}
              {requestStatus === "pending" ? (
                <button
                  onClick={() => handleCancelRequest(id)}
                  disabled={isJoining}
                  className={`flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 border ${
                    isJoining
                      ? "bg-red-300 text-white border-red-300 cursor-not-allowed"
                      : "bg-white text-red-600 border-red-600 hover:bg-red-50"
                  }`}
                >
                  {isJoining ? "Canceling..." : "Cancel Request"}
                </button>
              ) : (
                <button
                  onClick={() => handleRequestToJoin(id)}
                  disabled={isJoining}
                  className={`flex-1 px-4 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 border ${
                    isJoining
                      ? "bg-gray-400 text-white border-gray-400 cursor-not-allowed"
                      : "bg-[#04445F] text-white border-[#04445F] hover:bg-[#033348]"
                  }`}
                >
                  {isJoining ? "Sending..." : "Ask to Join"}
                </button>
              )}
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
