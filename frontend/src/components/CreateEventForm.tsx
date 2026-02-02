// CreateEventForm.tsx
import React, { useState } from "react";
import { useTheme } from "../App"; // <-- import theme

interface CreateEventFormProps {
  onSubmit: (data: any) => void;
  onCancel?: () => void;
}

const CreateEventForm: React.FC<CreateEventFormProps> = ({ onSubmit, onCancel }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [sponsor, setSponsor] = useState("");
  const [link, setLink] = useState("");
  const [isPublic, setIsPublic] = useState(true);

  const { isDarkMode } = useTheme(); // <-- get global theme

  // Classes based on theme
  const bgColor = isDarkMode ? "bg-gray-900" : "bg-white";
  const textColor = isDarkMode ? "text-gray-200" : "text-gray-900";
  const borderColor = isDarkMode ? "border-gray-700" : "border-gray-300";
  const inputBg = isDarkMode ? "bg-gray-800" : "bg-white";
  const inputText = isDarkMode ? "text-gray-200" : "text-gray-900";

  const handleSubmit = () => {
    onSubmit({ title, description, date, time, sponsor, link, isPublic });
    setTitle(""); setDescription(""); setDate(""); setTime(""); setSponsor(""); setLink(""); setIsPublic(true);
    onCancel?.();
  };

  return (
    <div className={`${bgColor} p-6 rounded-lg shadow mb-6 max-w-md mx-auto ${borderColor}`}>
      <h2 className={`text-lg font-semibold mb-4 ${textColor}`}>Create Event</h2>

      <input
        type="text"
        placeholder="Title"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        className={`w-full p-2 border rounded mb-3 ${borderColor} ${inputBg} ${inputText}`}
      />
      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        className={`w-full p-2 border rounded mb-3 ${borderColor} ${inputBg} ${inputText}`}
      />
      <input
        type="date"
        value={date}
        onChange={(e) => setDate(e.target.value)}
        className={`w-full p-2 border rounded mb-3 ${borderColor} ${inputBg} ${inputText}`}
      />
      <input
        type="time"
        value={time}
        onChange={(e) => setTime(e.target.value)}
        className={`w-full p-2 border rounded mb-3 ${borderColor} ${inputBg} ${inputText}`}
      />
      <input
        type="text"
        placeholder="Sponsor"
        value={sponsor}
        onChange={(e) => setSponsor(e.target.value)}
        className={`w-full p-2 border rounded mb-3 ${borderColor} ${inputBg} ${inputText}`}
      />
      <input
        type="text"
        placeholder="Event Link"
        value={link}
        onChange={(e) => setLink(e.target.value)}
        className={`w-full p-2 border rounded mb-3 ${borderColor} ${inputBg} ${inputText}`}
      />

      <div className="flex items-center mb-3">
        <input type="checkbox" checked={isPublic} onChange={(e) => setIsPublic(e.target.checked)} id="publicEvent" />
        <label htmlFor="publicEvent" className={`ml-2 text-sm ${textColor}`}>Public Event</label>
      </div>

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
          className="px-4 py-2 rounded bg-green-600 text-white hover:bg-green-700"
        >
          Create
        </button>
      </div>
    </div>
  );
};

export default CreateEventForm;
