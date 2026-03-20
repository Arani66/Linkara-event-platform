import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Users, X, Search, UserMinus, Loader2, ShieldAlert } from "lucide-react";
import { useTheme } from "../../App";
import { communityAPI, CommunityMember } from "../../api/community.api";

type MembersRemoveProps = {
  memberCount: number;
  onMemberRemoved: (newCount: number) => void;
  previewCommunityId?: number;
  allowRemove?: boolean;
};

const MembersRemove: React.FC<MembersRemoveProps> = ({
  memberCount,
  onMemberRemoved,
  previewCommunityId,
  allowRemove = true,
}) => {
  const { isDarkMode } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [members, setMembers] = useState<CommunityMember[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [removingId, setRemovingId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  // Fetch members when dropdown opens
  useEffect(() => {
    if (!isOpen) return;
    const fetchMembers = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await communityAPI.getMembers(previewCommunityId);
        // Handle both { data: [...] } and [...] response shapes
        const data = (response as any).data ?? response;
        setMembers(Array.isArray(data) ? data : []);
      } catch (err: any) {
        setError(err?.response?.data?.error || err.message || "Failed to load members");
      } finally {
        setLoading(false);
      }
    };
    fetchMembers();
  }, [isOpen, previewCommunityId]);

  const handleRemove = async (memberId: number, memberName: string) => {
    if (!confirm(`Remove ${memberName} from the community?`)) return;
    setRemovingId(memberId);
    try {
      await communityAPI.removeMember(memberId, previewCommunityId);
      // Calculate the new array and send its length to the parent
      setMembers((prev) => {
        const newArray = prev.filter((m) => m.id !== memberId);
        onMemberRemoved(newArray.length); 
        return newArray;
      });
    } catch (err: any) {
      alert(err?.response?.data?.error || err.message || "Failed to remove member");
    } finally {
      setRemovingId(null);
    }
  };

  const filtered = members.filter(
    (m) =>
      m.full_name?.toLowerCase().includes(searchText.toLowerCase()) ||
      m.email?.toLowerCase().includes(searchText.toLowerCase())
  );

  const getInitials = (name: string) =>
    name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : "?";

  const toAssetUrl = (url?: string | null) => {
    if (!url) return null;
    if (url.startsWith("http")) return url;
    const uploadsBase = (import.meta.env.VITE_API_URL || "/api").replace(/\/api\/?$/, "");
    return `${uploadsBase}${url}`;
  };

  const avatarColors = [
    "bg-blue-500", "bg-emerald-500", "bg-violet-500",
    "bg-amber-500", "bg-rose-500", "bg-cyan-500", "bg-pink-500",
  ];
  const getAvatarColor = (id: number) => avatarColors[id % avatarColors.length];

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Trigger button — matches existing tab pill style */}
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold transition-all duration-200 ${
          isOpen
            ? isDarkMode ? "bg-gray-700 text-blue-400" : "bg-white text-[#04445F]"
            : isDarkMode ? "text-gray-400 hover:bg-gray-800" : "text-white/70 hover:text-white hover:bg-white/10"
        }`}
      >
        <Users size={14} />
        <span>Members</span>
        <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${
          isOpen
            ? isDarkMode ? "bg-blue-500/20 text-blue-400" : "bg-[#04445F] text-white"
            : isDarkMode ? "bg-gray-700 text-gray-300" : "bg-white/20 text-white"
        }`}>
          {memberCount}
        </span>
      </button>

      {/* Dropdown panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.97 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
            className={`absolute right-0 top-full mt-2 w-80 rounded-2xl shadow-2xl border z-50 overflow-hidden ${
              isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
            }`}
          >
            {/* Header */}
            <div className={`px-4 py-3 flex items-center justify-between border-b ${
              isDarkMode ? "border-gray-800" : "border-gray-100"
            }`}>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-[#04445F] flex items-center justify-center">
                  <Users size={13} className="text-white" />
                </div>
                <div>
                  <p className={`text-sm font-bold ${isDarkMode ? "text-white" : "text-gray-800"}`}>
                    Community Members
                  </p>
                  <p className={`text-xs ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
                    {members.length} member{members.length !== 1 ? "s" : ""}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className={`p-1.5 rounded-lg transition-colors ${
                  isDarkMode ? "hover:bg-gray-800 text-gray-500" : "hover:bg-gray-100 text-gray-400"
                }`}
              >
                <X size={14} />
              </button>
            </div>

            {/* Search */}
            <div className={`px-3 py-2.5 border-b ${isDarkMode ? "border-gray-800" : "border-gray-100"}`}>
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl ${
                isDarkMode ? "bg-gray-800" : "bg-gray-50"
              }`}>
                <Search size={13} className={isDarkMode ? "text-gray-500" : "text-gray-400"} />
                <input
                  type="text"
                  placeholder="Search members..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  className={`flex-1 text-xs bg-transparent outline-none ${
                    isDarkMode ? "text-gray-200 placeholder-gray-600" : "text-gray-700 placeholder-gray-400"
                  }`}
                />
              </div>
            </div>

            {/* Member list */}
            <div className="overflow-y-auto max-h-64 scrollbar-none">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-10 gap-2">
                  <Loader2 size={20} className="animate-spin text-[#04445F]" />
                  <p className={`text-xs ${isDarkMode ? "text-gray-500" : "text-gray-400"}`}>
                    Loading members...
                  </p>
                </div>
              ) : error ? (
                <div className="flex flex-col items-center justify-center py-8 gap-2 px-4">
                  <ShieldAlert size={20} className="text-red-400" />
                  <p className="text-xs text-red-400 text-center">{error}</p>
                </div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-10 gap-2">
                  <Users size={20} className={isDarkMode ? "text-gray-700" : "text-gray-300"} />
                  <p className={`text-xs ${isDarkMode ? "text-gray-600" : "text-gray-400"}`}>
                    {searchText ? "No members match your search" : "No members yet"}
                  </p>
                </div>
              ) : (
                <div className="p-2 space-y-1">
                  {filtered.map((member) => (
                    <motion.div
                      key={member.id}
                      layout
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 8 }}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl group transition-colors ${
                        isDarkMode ? "hover:bg-gray-800" : "hover:bg-gray-50"
                      }`}
                    >
                      {/* Avatar */}
                      {toAssetUrl(member.profile_image_url) ? (
                        <img
                          src={toAssetUrl(member.profile_image_url) || ""}
                          alt={member.full_name || "Member"}
                          className="w-8 h-8 rounded-full object-cover flex-shrink-0"
                        />
                      ) : (
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 ${getAvatarColor(member.id)}`}>
                          {getInitials(member.full_name)}
                        </div>
                      )}

                      {/* Info */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold truncate ${
                          isDarkMode ? "text-gray-200" : "text-gray-800"
                        }`}>
                          {member.full_name || "Unknown"}
                        </p>
                        <p className={`text-xs truncate ${
                          isDarkMode ? "text-gray-500" : "text-gray-400"
                        }`}>
                          {member.email}
                        </p>
                      </div>

                      {/* Remove button — visible on hover */}
                      {allowRemove && (
                        <button
                          onClick={() => handleRemove(member.id, member.full_name)}
                          disabled={removingId === member.id}
                          className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all opacity-0 group-hover:opacity-100 ${
                            removingId === member.id
                              ? "opacity-100 cursor-not-allowed bg-gray-100 text-gray-400"
                              : "bg-red-50 text-red-500 hover:bg-red-100 border border-red-100"
                          }`}
                        >
                          {removingId === member.id ? (
                            <Loader2 size={11} className="animate-spin" />
                          ) : (
                            <UserMinus size={11} />
                          )}
                          <span>{removingId === member.id ? "Removing..." : "Remove"}</span>
                        </button>
                      )}
                    </motion.div>
                  ))}
                </div>
              )}
            </div>

            {/* Footer hint */}
            {!loading && !error && filtered.length > 0 && allowRemove && (
              <div className={`px-4 py-2.5 border-t text-center ${
                isDarkMode ? "border-gray-800" : "border-gray-100"
              }`}>
                <p className={`text-xs ${isDarkMode ? "text-gray-600" : "text-gray-400"}`}>
                  Hover a member and click Remove to remove them
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MembersRemove;