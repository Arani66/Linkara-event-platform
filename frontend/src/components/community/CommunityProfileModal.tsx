import React, { useMemo, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Camera, Loader2, X } from "lucide-react";
import { useTheme } from "../../App";

type ProfileUser = {
  full_name?: string;
  email?: string;
  club_name?: string | null;
  profile_image_url?: string | null;
};

interface CommunityProfileModalProps {
  open: boolean;
  onClose: () => void;
  user: ProfileUser;
  onImageUpload: (file: File) => Promise<void>;
  isUploading: boolean;
  uploadError: string | null;
  uploadSuccess?: string | null;
}

const getInitials = (name?: string): string => {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  return parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || "").join("") || "U";
};

const toAssetUrl = (url?: string | null): string | null => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  const uploadsBase = (import.meta.env.VITE_API_URL || "/api").replace(/\/api\/?$/, "");
  return `${uploadsBase}${url}`;
};

const CommunityProfileModal: React.FC<CommunityProfileModalProps> = ({
  open,
  onClose,
  user,
  onImageUpload,
  isUploading,
  uploadError,
  uploadSuccess,
}) => {
  const { isDarkMode } = useTheme();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const initials = useMemo(() => getInitials(user.full_name), [user.full_name]);
  const imageUrl = useMemo(() => toAssetUrl(user.profile_image_url), [user.profile_image_url]);

  const handlePickImage = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    await onImageUpload(file);
    event.target.value = "";
  };

  if (!open) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[140] bg-black/50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        <motion.div
          initial={{ y: 14, opacity: 0, scale: 0.98 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 14, opacity: 0, scale: 0.98 }}
          onClick={(e) => e.stopPropagation()}
          className={`w-full max-w-md rounded-2xl border shadow-2xl overflow-hidden ${
            isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"
          }`}
        >
          <div
            className={`px-4 sm:px-5 py-4 border-b flex items-center justify-between ${
              isDarkMode ? "border-gray-700" : "border-gray-200"
            }`}
          >
            <h2 className={`text-base sm:text-lg font-bold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}>
              My Profile
            </h2>
            <button
              onClick={onClose}
              className={`p-2 rounded-lg transition-colors ${
                isDarkMode ? "text-gray-300 hover:bg-gray-800" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <X size={18} />
            </button>
          </div>

          <div className="px-4 sm:px-5 py-5 sm:py-6 space-y-5">
            <div className="flex flex-col items-center text-center">
              <div className="relative">
                {imageUrl ? (
                  <img
                    src={imageUrl}
                    alt="Profile"
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-full object-cover border-2 border-white/20"
                  />
                ) : (
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-[#04445F] text-white flex items-center justify-center text-xl sm:text-2xl font-bold">
                    {initials}
                  </div>
                )}
              </div>

              <button
                onClick={handlePickImage}
                disabled={isUploading}
                className={`mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-colors ${
                  isDarkMode
                    ? "bg-gray-800 text-gray-100 hover:bg-gray-700 disabled:opacity-60"
                    : "bg-[#04445F] text-white hover:bg-[#03364D] disabled:opacity-60"
                }`}
              >
                {isUploading ? <Loader2 size={15} className="animate-spin" /> : <Camera size={15} />}
                {isUploading ? "Uploading..." : "Upload Photo"}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            {uploadError && (
              <p className="text-sm text-red-500 text-center">{uploadError}</p>
            )}

            {uploadSuccess && (
              <p className="text-sm text-green-600 dark:text-green-400 text-center">{uploadSuccess}</p>
            )}

            <div className={`rounded-xl border p-4 space-y-3 ${isDarkMode ? "border-gray-700" : "border-gray-200"}`}>
              <div>
                <p className={`text-xs uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                  Name
                </p>
                <p className={`text-sm sm:text-base font-semibold break-words ${isDarkMode ? "text-gray-100" : "text-gray-800"}`}>
                  {user.full_name || "-"}
                </p>
              </div>

              <div>
                <p className={`text-xs uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                  Email
                </p>
                <p className={`text-sm sm:text-base break-all ${isDarkMode ? "text-gray-200" : "text-gray-700"}`}>
                  {user.email || "-"}
                </p>
              </div>

              <div>
                <p className={`text-xs uppercase tracking-wide ${isDarkMode ? "text-gray-400" : "text-gray-500"}`}>
                  Club Name
                </p>
                <p className={`text-sm sm:text-base break-words ${isDarkMode ? "text-gray-200" : "text-gray-700"}`}>
                  {user.club_name || "-"}
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default CommunityProfileModal;
