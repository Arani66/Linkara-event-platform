import React, { useState, useEffect } from "react";
import { X, Upload, Link2 } from "lucide-react";
import { useTheme } from "../App";

interface CreatePostFormProps {
  onSubmit: (data: PostFormData) => void;
  onCancel: () => void;
  availableEvents?: Event[]; // Pass from parent
}

export interface PostFormData {
  caption: string;
  link?: string;
  hashtags?: string[];
  image?: File;
  eventId?: number;
}

interface Event {
  id: number;
  title: string;
  eventDate: string;
  isPublic: boolean;
}

const CreatePostForm: React.FC<CreatePostFormProps> = ({ onSubmit, onCancel, availableEvents = [] }) => {
  const { isDarkMode } = useTheme();
  
  const [formData, setFormData] = useState<PostFormData>({
    caption: "",
    link: "",
    hashtags: [],
    eventId: undefined,
  });
  
  const [imagePreview, setImagePreview] = useState<string>("");
  const [hashtagInput, setHashtagInput] = useState("");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleHashtagInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setHashtagInput(value);
    
    // Parse hashtags (space or comma separated)
    const tags = value
      .split(/[\s,]+/)
      .filter(tag => tag.startsWith('#'))
      .map(tag => tag.trim());
    
    setFormData({ ...formData, hashtags: tags });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.caption.trim()) {
      alert("Please write something in your post");
      return;
    }
    onSubmit(formData);
  };

  const selectedEvent = availableEvents.find(e => e.id === formData.eventId);

  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";
  const inputBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const borderColor = isDarkMode ? "border-gray-700" : "border-gray-300";
  const textColor = isDarkMode ? "text-white" : "text-gray-800";
  const labelColor = isDarkMode ? "text-gray-300" : "text-gray-700";

  return (
    <div className={`${cardBg} rounded-xl shadow-lg border ${isDarkMode ? "border-gray-700" : "border-gray-200"} overflow-hidden max-w-2xl mx-auto`}>
      {/* Header */}
      <div className={`px-6 py-4 border-b flex justify-between items-center ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}>
        <h2 className={`text-xl font-bold ${textColor}`}>Create Post</h2>
        <button onClick={onCancel} className={`${isDarkMode ? "text-gray-400 hover:text-gray-200" : "text-gray-500 hover:text-gray-700"}`}>
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-4">
          {/* Caption */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
              What's happening in your community?
            </label>
            <textarea
              value={formData.caption}
              onChange={(e) => setFormData({ ...formData, caption: e.target.value })}
              placeholder="Excited to announce our upcoming Tech Fest! Registration opens next week. Stay tuned! 🎉"
              rows={4}
              className={`w-full px-4 py-3 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none`}
            />
          </div>

          {/* Link to Event */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
              Link to Event (Optional)
            </label>
            <select
              value={formData.eventId || ""}
              onChange={(e) => setFormData({ ...formData, eventId: e.target.value ? parseInt(e.target.value) : undefined })}
              className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            >
              <option value="">None (General Post)</option>
              {availableEvents.map((event) => (
                <option key={event.id} value={event.id}>
                  {event.title} ({new Date(event.eventDate).toLocaleDateString()}) {event.isPublic ? "🟢 Public" : "🔒 Private"}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">
              ℹ️ Link this post to an event for better organization
            </p>
          </div>

          {/* External Link */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
              External Link (Optional)
            </label>
            <div className="relative">
              <Link2 className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`} />
              <input
                type="url"
                value={formData.link}
                onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                placeholder="https://techfest2026.com/register"
                className={`w-full pl-10 pr-4 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
              />
            </div>
          </div>

          {/* Hashtags */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
              Hashtags (Optional)
            </label>
            <input
              type="text"
              value={hashtagInput}
              onChange={handleHashtagInput}
              placeholder="#TechFest #Innovation #IEEE"
              className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
            />
            <p className="text-xs text-gray-500 mt-1">
              Separate with spaces or commas
            </p>
          </div>

          {/* Image Upload */}
          <div>
            <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
              Image (Optional)
            </label>
            <div className={`border-2 border-dashed rounded-lg p-6 text-center ${borderColor} ${isDarkMode ? "bg-gray-800" : "bg-gray-50"}`}>
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
                id="post-image-upload"
              />
              <label htmlFor="post-image-upload" className="cursor-pointer">
                <Upload className={`mx-auto mb-2 w-8 h-8 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`} />
                <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
                  Click to upload or drag & drop
                </p>
                <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
              </label>
              {imagePreview && (
                <img src={imagePreview} alt="Preview" className="mt-4 max-h-40 mx-auto rounded-lg" />
              )}
            </div>
          </div>

          {/* Preview */}
          {formData.caption && (
            <div>
              <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                📊 Post Preview:
              </label>
              <div className={`border rounded-lg p-4 ${borderColor} ${isDarkMode ? "bg-gray-800" : "bg-gray-50"}`}>
                {selectedEvent && (
                  <div className="mb-2 flex items-center gap-2 text-xs font-bold">
                    <span className={selectedEvent.isPublic ? "text-green-500" : "text-orange-500"}>
                      {selectedEvent.isPublic ? "🟢" : "🔒"}
                    </span>
                    <span className={textColor}>{selectedEvent.title}</span>
                    <span className="text-gray-500">• {new Date(selectedEvent.eventDate).toLocaleDateString()}</span>
                  </div>
                )}
                <p className={`text-sm whitespace-pre-line ${textColor}`}>{formData.caption}</p>
                {formData.link && (
                  <a href={formData.link} className="text-blue-500 text-sm block mt-2 hover:underline">
                    🔗 {formData.link}
                  </a>
                )}
                {formData.hashtags && formData.hashtags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {formData.hashtags.map((tag, idx) => (
                      <span key={idx} className={`text-xs font-medium px-2 py-1 rounded-full ${isDarkMode ? "bg-blue-800 text-blue-200" : "bg-blue-100 text-blue-600"}`}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`px-6 py-4 border-t flex justify-end gap-3 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}>
          <button
            type="button"
            onClick={onCancel}
            className={`px-6 py-2 rounded-lg font-medium transition-colors ${isDarkMode ? "bg-gray-700 hover:bg-gray-600 text-white" : "bg-gray-300 hover:bg-gray-400 text-gray-800"}`}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Post 📤
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePostForm;