// CreatePostForm.tsx
import React, { useState } from "react";
import { useTheme } from "../App"; // <-- import theme

interface CreatePostFormProps {
  onSubmit: (data: any) => void;
  onCancel?: () => void;
}

const CreatePostForm: React.FC<CreatePostFormProps> = ({ onSubmit, onCancel }) => {
  const [caption, setCaption] = useState("");
  const [link, setLink] = useState("");
  const [hashtags, setHashtags] = useState("");
  const [image, setImage] = useState<File | null>(null);

  const { isDarkMode } = useTheme(); // <-- get global theme

  // Classes based on theme
  const bgColor = isDarkMode ? "bg-gray-900" : "bg-white";
  const textColor = isDarkMode ? "text-gray-200" : "text-gray-900";
  const borderColor = isDarkMode ? "border-gray-700" : "border-gray-300";
  const inputBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const inputText = isDarkMode ? "text-gray-200" : "text-gray-900";

  const handleSubmit = () => {
    onSubmit({
      caption,
      link,
      hashtags: hashtags.split(",").map((h) => h.trim()),
      image,
    });
    setCaption(""); setLink(""); setHashtags(""); setImage(null);
    onCancel?.();
  };

  return (
    <div className={`${bgColor} p-6 rounded-lg shadow mb-6 max-w-md mx-auto`}>
      <h2 className={`text-lg font-semibold mb-4 ${textColor}`}>Create Post</h2>

      <textarea
        value={caption}
        onChange={(e) => setCaption(e.target.value)}
        placeholder="Caption / Description"
        className={`w-full p-2 border rounded mb-3 ${borderColor} ${inputBg} ${inputText}`}
      />

      <input
        type="text"
        value={link}
        onChange={(e) => setLink(e.target.value)}
        placeholder="Optional Link"
        className={`w-full p-2 border rounded mb-3 ${borderColor} ${inputBg} ${inputText}`}
      />

      <input
        type="text"
        value={hashtags}
        onChange={(e) => setHashtags(e.target.value)}
        placeholder="Hashtags (comma separated)"
        className={`w-full p-2 border rounded mb-3 ${borderColor} ${inputBg} ${inputText}`}
      />

      <input
        type="file"
        onChange={(e) => e.target.files && setImage(e.target.files[0])}
        className={`mb-3 ${inputBg} ${textColor}`}
      />

      <div className="flex justify-end gap-2">
        {onCancel && (
          <button
            onClick={onCancel}
            className={`px-4 py-2 rounded border ${borderColor} ${textColor}`}
          >
            Cancel
          </button>
        )}
        <button
          onClick={handleSubmit}
          className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700"
        >
          Create
        </button>
      </div>
    </div>
  );
};

export default CreatePostForm;
