import React, { useState } from "react";
import { X, Upload, Calendar as CalendarIcon, Clock } from "lucide-react";
import { useTheme } from "../App";

interface CreateEventFormProps {
  onSubmit: (data: EventFormData) => void;
  onCancel: () => void;
}

export interface EventFormData {
  title: string;
  description: string;
  eventDate: string;
  eventTime: string;
  registrationDeadline?: string;
  sponsor: string;
  image?: File;
  isPublic: boolean;
  requiresRegistration: boolean;
  maxParticipants?: number;
}

const sponsorList = [
  { id: 1, name: "GreenLife Corp" },
  { id: 2, name: "Tech Innovators" },
  { id: 3, name: "Eco Foundation" },
];

const CreateEventForm: React.FC<CreateEventFormProps> = ({ onSubmit, onCancel }) => {
  const { isDarkMode } = useTheme();
  
  const [formData, setFormData] = useState<EventFormData>({
    title: "",
    description: "",
    eventDate: "",
    eventTime: "",
    registrationDeadline: "",
    sponsor: "",
    isPublic: true,
    requiresRegistration: false,
    maxParticipants: undefined,
  });
  
  const [imagePreview, setImagePreview] = useState<string>("");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData({ ...formData, image: file });
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.eventDate || !formData.eventTime || !formData.sponsor) {
      alert("Please fill in all required fields");
      return;
    }
    onSubmit(formData);
  };

  const cardBg = isDarkMode ? "bg-gray-900" : "bg-white";
  const inputBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const borderColor = isDarkMode ? "border-gray-700" : "border-gray-300";
  const textColor = isDarkMode ? "text-white" : "text-gray-800";
  const labelColor = isDarkMode ? "text-gray-300" : "text-gray-700";

  return (
    <div className={`${cardBg} rounded-xl shadow-lg border ${isDarkMode ? "border-gray-700" : "border-gray-200"} overflow-hidden max-w-4xl mx-auto`}>
      {/* Header */}
      <div className={`px-6 py-4 border-b flex justify-between items-center ${isDarkMode ? "bg-gray-800 border-gray-700" : "bg-gray-50 border-gray-200"}`}>
        <h2 className={`text-xl font-bold ${textColor}`}>Create Event</h2>
        <button onClick={onCancel} className={`${isDarkMode ? "text-gray-400 hover:text-gray-200" : "text-gray-500 hover:text-gray-700"}`}>
          <X size={24} />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="p-6 space-y-6">
          {/* Grid Layout - 2 Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Left Column */}
            <div className="space-y-4">
              {/* Event Title */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                  Event Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="Tech Fest 2026"
                  className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                />
              </div>

              {/* Description */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Annual technology festival featuring workshops, hackathons..."
                  rows={4}
                  className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none`}
                />
              </div>

              {/* Event Date */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                  Event Date <span className="text-red-500">*</span>
                  <span className="text-xs font-normal ml-2">(When event happens)</span>
                </label>
                <div className="relative">
                  <CalendarIcon className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`} />
                  <input
                    type="date"
                    value={formData.eventDate}
                    onChange={(e) => setFormData({ ...formData, eventDate: e.target.value })}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  />
                </div>
              </div>

              {/* Event Time */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                  Event Time <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Clock className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`} />
                  <input
                    type="time"
                    value={formData.eventTime}
                    onChange={(e) => setFormData({ ...formData, eventTime: e.target.value })}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  />
                </div>
              </div>

              {/* Registration Deadline */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                  Registration Deadline (Optional)
                  <span className="text-xs font-normal ml-2 block mt-1">Leave blank if no registration required</span>
                </label>
                <div className="relative">
                  <CalendarIcon className={`absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 ${isDarkMode ? "text-gray-400" : "text-gray-500"}`} />
                  <input
                    type="date"
                    value={formData.registrationDeadline}
                    onChange={(e) => setFormData({ ...formData, registrationDeadline: e.target.value })}
                    className={`w-full pl-10 pr-4 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                  />
                </div>
              </div>
            </div>

            {/* Right Column */}
            <div className="space-y-4">
              {/* Sponsor */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                  Sponsor <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.sponsor}
                  onChange={(e) => setFormData({ ...formData, sponsor: e.target.value })}
                  className={`w-full px-4 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                >
                  <option value="">Select Sponsor</option>
                  {sponsorList.map((s) => (
                    <option key={s.id} value={s.name}>{s.name}</option>
                  ))}
                </select>
              </div>

              {/* Event Image */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                  Event Image (Optional)
                </label>
                <div className={`border-2 border-dashed rounded-lg p-6 text-center ${borderColor} ${isDarkMode ? "bg-gray-800" : "bg-gray-50"}`}>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="hidden"
                    id="event-image-upload"
                  />
                  <label htmlFor="event-image-upload" className="cursor-pointer">
                    <Upload className={`mx-auto mb-2 w-8 h-8 ${isDarkMode ? "text-gray-500" : "text-gray-400"}`} />
                    <p className={`text-sm ${isDarkMode ? "text-gray-400" : "text-gray-600"}`}>
                      Click to upload or drag & drop
                    </p>
                    <p className="text-xs text-gray-500 mt-1">PNG, JPG up to 5MB</p>
                  </label>
                  {imagePreview && (
                    <img src={imagePreview} alt="Preview" className="mt-4 max-h-32 mx-auto rounded-lg" />
                  )}
                </div>
              </div>

              {/* Visibility Settings */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                  Visibility Settings
                </label>
                <div className={`border rounded-lg p-4 space-y-3 ${borderColor} ${isDarkMode ? "bg-gray-800" : "bg-gray-50"}`}>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="visibility"
                      checked={formData.isPublic === true}
                      onChange={() => setFormData({ ...formData, isPublic: true })}
                      className="mt-1"
                    />
                    <div>
                      <p className={`font-bold text-sm ${textColor}`}>🟢 Public Event</p>
                      <p className="text-xs text-gray-500">Visible to everyone in home feeds</p>
                    </div>
                  </label>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="radio"
                      name="visibility"
                      checked={formData.isPublic === false}
                      onChange={() => setFormData({ ...formData, isPublic: false })}
                      className="mt-1"
                    />
                    <div>
                      <p className={`font-bold text-sm ${textColor}`}>🔒 Private Event</p>
                      <p className="text-xs text-gray-500">Community members only (visible to sponsors)</p>
                    </div>
                  </label>
                </div>
              </div>

              {/* Registration Settings */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${labelColor}`}>
                  Registration Settings (Optional)
                </label>
                <div className={`border rounded-lg p-4 space-y-3 ${borderColor} ${isDarkMode ? "bg-gray-800" : "bg-gray-50"}`}>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.requiresRegistration}
                      onChange={(e) => setFormData({ ...formData, requiresRegistration: e.target.checked })}
                    />
                    <span className={`text-sm font-medium ${textColor}`}>Requires Registration</span>
                  </label>
                  
                  {formData.requiresRegistration && (
                    <div>
                      <label className={`block text-xs font-bold mb-1 ${labelColor}`}>
                        Max Participants (Optional)
                      </label>
                      <input
                        type="number"
                        value={formData.maxParticipants || ""}
                        onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value ? parseInt(e.target.value) : undefined })}
                        placeholder="100"
                        className={`w-full px-3 py-2 rounded-lg border ${borderColor} ${inputBg} ${textColor} text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent`}
                      />
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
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
            Create Event 🚀
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateEventForm;