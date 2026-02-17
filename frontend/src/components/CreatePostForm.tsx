import React, { useState, useEffect } from "react";
import { X, Image as ImageIcon } from "lucide-react";
import { useTheme } from "../App";

interface CreatePostFormProps {
  onSubmit: (data: PostFormData) => void;
  onCancel: () => void;
  initialData?: Partial<PostFormData>;
}

export interface PostFormData {
  heading: string;
  description: string;
  image?: File;
}

const CreatePostForm: React.FC<CreatePostFormProps> = ({ onSubmit, onCancel, initialData }) => {
  const { isDarkMode } = useTheme();
  
  const [formData, setFormData] = useState<PostFormData>({
    heading: initialData?.heading || "",
    description: initialData?.description || "",
  });
  
  const [imagePreview, setImagePreview] = useState<string>("");

  // Update form when initialData changes (for edit mode)
  useEffect(() => {
    if (initialData) {
      setFormData({
        heading: initialData.heading || "",
        description: initialData.description || "",
      });
    }
  }, [initialData]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        alert('Please upload an image file (PNG or JPG)');
        return;
      }
      setFormData({ ...formData, image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.heading.trim()) {
      alert("Heading is required");
      return;
    }
    if (!formData.description.trim()) {
      alert("Description is required");
      return;
    }
    
    onSubmit(formData);
  };

  return (
    <div className={`relative w-full max-w-3xl mx-auto rounded-2xl shadow-2xl border overflow-hidden flex flex-col max-h-[90vh] ${isDarkMode ? "bg-gray-900 border-gray-700" : "bg-white border-gray-200"}`}>
      {/* Header */}
      <div className={`px-4 sm:px-6 py-3 sm:py-4 border-b flex justify-between items-center ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}>
        <h2 className={`text-lg sm:text-xl font-bold ${isDarkMode ? "text-white" : "text-[#04445F]"}`}>
          {initialData ? "Edit Post" : "Create Post"}
        </h2>
        <button 
          onClick={onCancel} 
          className={`p-2 rounded-full hover:bg-gray-200/20 transition-colors ${isDarkMode ? "text-white" : "text-gray-600"}`}
        >
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
            {/* Left Column */}
            <div className="space-y-3 sm:space-y-4">
              {/* Heading */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 flex items-center gap-1">
                  Heading <span className="text-red-500 text-sm">*</span>
                </label>
                <input 
                  placeholder="Enter post heading" 
                  value={formData.heading} 
                  onChange={(e) => setFormData({ ...formData, heading: e.target.value })} 
                  className={`w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm outline-none transition-all ${isDarkMode ? "bg-gray-800 border-gray-700 text-white focus:bg-gray-800" : "bg-white border-gray-300 text-gray-800 focus:bg-white"}`} 
                />
              </div>

              {/* Description */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 flex items-center gap-1">
                  Description <span className="text-red-500 text-sm">*</span>
                </label>
                <textarea 
                  placeholder="Enter post description..." 
                  value={formData.description} 
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                  rows={6}
                  className={`w-full border rounded-xl px-3 sm:px-4 py-2 sm:py-2.5 text-sm outline-none transition-all resize-none ${isDarkMode ? "bg-gray-800 border-gray-700 text-white focus:bg-gray-800" : "bg-white border-gray-300 text-gray-800 focus:bg-white"}`} 
                />
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-3 sm:space-y-4">
              {/* Image Upload (Optional) */}
              <div>
                <label className="text-[10px] font-bold uppercase text-gray-500 mb-1 block">
                  Post Image (Optional)
                </label>
                <div className={`p-4 sm:p-6 border-2 border-dashed rounded-xl text-center transition-all ${isDarkMode ? "border-gray-700 hover:border-blue-500 bg-gray-800/50" : "border-gray-300 hover:border-blue-500 bg-gray-50"}`}>
                  <label className="cursor-pointer">
                    <input 
                      type="file" 
                      accept="image/png, image/jpeg, image/jpg" 
                      onChange={handleImageChange} 
                      className="hidden" 
                      id="post-image-upload"
                    />
                    {imagePreview ? (
                      <div className="space-y-2">
                        <img src={imagePreview} alt="Preview" className="max-h-32 sm:max-h-40 mx-auto rounded-lg" />
                        <span className="text-xs font-semibold text-blue-500 block">
                          Click to change image
                        </span>
                      </div>
                    ) : (
                      <>
                        <ImageIcon className="mx-auto mb-2 text-blue-500" size={28} />
                        <span className="text-xs font-semibold block">
                          Upload Post Image
                        </span>
                        <p className="text-[10px] text-gray-500 mt-1">PNG or JPG (max 5MB)</p>
                      </>
                    )}
                  </label>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className={`px-4 sm:px-6 py-3 sm:py-4 border-t flex justify-end gap-2 sm:gap-3 ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50"}`}>
          <button 
            type="button"
            onClick={onCancel} 
            className={`px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${isDarkMode ? "bg-gray-700 text-gray-300 hover:bg-gray-600" : "bg-gray-200 text-gray-700 hover:bg-gray-300"}`}
          >
            Cancel
          </button>
          <button 
            type="submit"
            className="px-4 sm:px-6 py-2 sm:py-2.5 rounded-xl text-xs sm:text-sm font-bold shadow-lg transition-all bg-[#04445F] text-white hover:bg-[#065a7e]"
          >
            {initialData ? "Update Post" : "Create Post"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreatePostForm;