import React, { useState } from "react";
import { Calendar } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { DollarSign } from "lucide-react";
import { Image } from "lucide-react";
import { Book } from "lucide-react";
import { PersonStanding } from "lucide-react";
import { X } from "lucide-react";
import { Send } from "lucide-react";
import { useTheme } from "../App";
import { createPortal } from "react-dom";
import { sponsorshipAPI } from "../api/sponsorships.api";

type NameFieldprops = {
  name: string;
  setName: React.Dispatch<React.SetStateAction<string>>;
};
type DateFieldprops = {
  date: Date;
  setDate: React.Dispatch<React.SetStateAction<Date>>;
};

type DescriptionFieldprops = {
  Des: string;
  setDes: React.Dispatch<React.SetStateAction<string>>;
};
type EventFieldprops = {
  Event: string;
  setEvent: React.Dispatch<React.SetStateAction<string>>;
};

type DocumentFieldProps = {
  documents: (File | null)[];
  setDocuments: React.Dispatch<React.SetStateAction<(File | null)[]>>;
};

type DocumentUploadProps = {
  documents: (File | null)[];
  setDocuments: React.Dispatch<React.SetStateAction<(File | null)[]>>;
};
type ImageUploadProps = {
  image: (File | null)[];
  setImage: React.Dispatch<React.SetStateAction<(File | null)[]>>;
};
type BudgetFieldProps = {
  budget: string;
  setBudget: React.Dispatch<React.SetStateAction<string>>;
};

type EventReachFieldProps = {
  reach: string;
  setReach: React.Dispatch<React.SetStateAction<string>>;
};

function EventReachField({ reach, setReach }: EventReachFieldProps) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="field-label">EVENT REACH</p>
      <div className="flex items-center">
        <div className="iconholder">
          <PersonStanding color="white" size={16} className="" />
        </div>
        <input
          type="text"
          className="BoxField"
          value={reach}
          placeholder="Expected audience size..."
          onChange={(e) => setReach(e.target.value)}
        />
      </div>
    </div>
  );
}

function BudgetField({ budget, setBudget }: BudgetFieldProps) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="field-label">BUDGET</p>
      <div className="flex items-center">
        <div className="iconholder">
          <DollarSign color="white" size={16} className="" />
        </div>
        <input
          type="text"
          className="BoxField"
          value={budget}
          placeholder="Enter budget..."
          onChange={(e) => setBudget(e.target.value)}
        />
      </div>
    </div>
  );
}

export function ImageUpload({ image, setImage }: ImageUploadProps) {
  const { isDarkMode } = useTheme();

  // Handle user selecting a file
  const handleChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const updatedImages = [...image];
    updatedImages[index] = file;
    setImage(updatedImages);
  };

  // Clean up memory leaks for Object URLs
  React.useEffect(() => {
    const urls = image.map((img) => (img ? URL.createObjectURL(img) : null));
    return () => {
      urls.forEach((url) => url && URL.revokeObjectURL(url)); // Clears browser memory when unmounted/changed
    };
  }, [image]);

  // For each image in the array, render a clickable box
  return (
    <div className="flex flex-col gap-4">
      <p className="field-label">IMAGE</p>
      <div className="flex flex-row gap-4">
        {image.map((img, index) => (
          <label
            key={index}
            className={`flex h-20 w-20 md:h-28 md:w-28 cursor-pointer flex-col items-center justify-center rounded-xl text-center transition-all hover:scale-105 hover:shadow-md focus-within:ring-2 focus-within:ring-blue-500 ${isDarkMode ? "bg-[#1e2d3d] border border-[#5be23d]/30" : "bg-gray-100 border border-gray-200"}`}
          >
            {img ? (
              <img
                src={URL.createObjectURL(img)}
                alt="preview"
                className="h-full w-full object-cover rounded-xl"
              />
            ) : (
              // Show icon + text if empty
              <div className="flex flex-col items-center gap-1 p-2">
                <Image color={isDarkMode ? "#5be23d" : "#14b8a6"} size={22} />
                <span className="text-[10px] md:text-xs text-gray-500 font-medium">
                  Upload Image
                </span>
              </div>
            )}

            {/*sr-only keeps it accessible for keyboard navigation! */}
            <input
              type="file"
              accept="image/png, image/jpeg, image/webp"
              className="sr-only"
              onChange={(e) => handleChange(index, e)}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

export function DocumentUpload({
  documents,
  setDocuments,
}: DocumentUploadProps) {
  const { isDarkMode } = useTheme();

  const handleChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const updatedDocs = [...documents];
    updatedDocs[index] = file;
    setDocuments(updatedDocs);
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="field-label">PDFs</p>
      <div className="flex flex-row gap-4">
        {documents.map((doc, index) => (
          <label
            key={index}
            className={`flex h-20 w-20 md:h-28 md:w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-center transition-all hover:scale-105 hover:shadow-md focus-within:ring-2 focus-within:ring-blue-500 ${isDarkMode ? "bg-[#1e2d3d] border border-[#5be23d]/30" : "bg-gray-100 border border-gray-200"}`}
          >
            {doc ? (
              <>
                <span className="text-xs font-semibold px-1 truncate w-full text-center">{doc.name}</span>
                <span className="text-xs text-gray-500">
                  {(doc.size / 1024).toFixed(1)} KB
                </span>
              </>
            ) : (
              <div className="flex flex-col items-center gap-1 p-2">
                <Book color={isDarkMode ? "#5be23d" : "#14b8a6"} size={22} />
                <span className="text-[10px] md:text-xs text-gray-500 font-medium">
                  Upload PDF
                </span>
              </div>
            )}

            {/* sr-only keeps it accessible */}
            <input
              type="file"
              accept="application/pdf"
              className="sr-only"
              onChange={(e) => handleChange(index, e)}
            />
          </label>
        ))}
      </div>
    </div>
  );
}

function EventField({ Event, setEvent }: EventFieldprops) {
  return (
    <div className="flex flex-col gap-2 w-full max-w-sm">
      <p className="field-label">CATEGORY</p>
      <div className="flex items-center">
        <select
          value={Event}
          onChange={(e) => setEvent(e.target.value)}
          className="CategorySelect"
        >
          <option value="">Select category</option>
          <option value="Music">Music</option>
          <option value="Sports">Sports</option>
          <option value="Technology">Tech</option>
          <option value="Dance">Dance</option>
          <option value="Entertainment">Entertainment</option>
        </select>
        <div className="iconholder-select">
          <ChevronDown size={16} color="white" />
        </div>
      </div>
    </div>
  );
}

function NameField({ name, setName }: NameFieldprops) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="field-label">HEADING</p>
      <input
        type="text"
        className="CurvedField"
        value={name}
        placeholder="Event heading..."
        onChange={(e) => setName(e.target.value)}
      />
    </div>
  );
}

function DateField({ date, setDate }: DateFieldprops) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="field-label">DATE</p>
      <div className="flex items-center">
        <div className="iconholder">
          <Calendar color="white" size={16} className="" />
        </div>
        <input
          type="date"
          className="BoxField"
          value={date.toISOString().split("T")[0]}
          onChange={(e) => setDate(new Date(e.target.value))}
        />
      </div>
    </div>
  );
}

function DescriptionField({ Des, setDes }: DescriptionFieldprops) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="field-label">DESCRIPTION</p>
      <textarea
        className="cp-textarea"
        value={Des}
        placeholder="Describe your event..."
        onChange={(e) => setDes(e.target.value)}
      />
    </div>
  );
}

type CreateEventSponProps = {
  isOpen: boolean;
  initialData?: any;
  onSubmit: () => void;
  onCancel: () => void;
};

function CreateSponEvent({
  isOpen,
  onSubmit,
  onCancel,
  initialData,
}: CreateEventSponProps) {
  const { isDarkMode } = useTheme();

  const [name, setName] = useState<string>("");
  const [date, setDate] = useState<Date>(new Date());
  const [Des, setDes] = useState<string>("");
  const [Event, setEvent] = useState<string>("");
  const [documents, setDocuments] = useState<(File | null)[]>([null, null]);
  const [image, setImage] = useState<(File | null)[]>([null, null]);
  const [budget, setBudget] = useState<string>("");
  const [reach, setReach] = useState<string>("");

  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>("");

  React.useEffect(() => {
    if (initialData) {
      setName(initialData.title || "");
      setDes(initialData.description || "");
      setEvent(initialData.category || "");
      setBudget(initialData.budget_required?.toString() || "");
      setDate(
        initialData.event_date ? new Date(initialData.event_date) : new Date(),
      );
      setReach(initialData.event_reach || "");
      setImage([null, null]);
      setDocuments([null, null]);
    } else {
      setName("");
      setDes("");
      setEvent("");
      setBudget("");
      setDate(new Date());
      setReach("");
      setImage([null, null]);
      setDocuments([null, null]);
    }
  }, [initialData, isOpen]);

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();

    setFormError("");

    if (!name || !Event || !budget) {
      setFormError(
        "Please fill in all required fields (Heading, Category and Budget).",
      );
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    console.log("Form Submitted! Packaging data...");

    const formData = new FormData();

    formData.append("title", name);
    formData.append("description", Des);
    formData.append("category", Event);
    formData.append("budget_required", budget);
    formData.append("event_date", date.toISOString().split("T")[0]);
    formData.append("event_reach", reach);

    if (image[0]) {
      formData.append("image", image[0]);
      console.log("📸 Adding image:", image[0].name);
    }

    if (documents[0]) {
      formData.append("pdf", documents[0]);
      console.log("📄 Adding PDF:", documents[0].name);
    }

    try {
      if (initialData?.id) {
        await sponsorshipAPI.updateWithFiles(initialData.id, formData);
      } else {
        await sponsorshipAPI.createWithFiles(formData);
      }

      setShowSuccess(true);

      setTimeout(() => {
        setShowSuccess(false);
        setIsSubmitting(false);
        onSubmit();
      }, 2000);
    } catch (error) {
      console.error("Failed to save event:", error);
      alert("Error saving event. Check the console!");
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm">

      <style>{`
        .field-label {
          font-size: 0.72rem;
          font-weight: 700;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: #6b7280;
        }
        .iconholder {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 8px 0 0 8px;
          background-color: #003d52;
          flex-shrink: 0;
        }
        .iconholder-select {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 40px;
          height: 40px;
          border-radius: 0 8px 8px 0;
          background-color: #003d52;
          flex-shrink: 0;
        }
        .BoxField {
          flex: 1;
          height: 40px;
          border-radius: 0 8px 8px 0;
          border: 1.5px solid #e5e7eb;
          border-left: none;
          padding: 0 12px;
          font-size: 0.9rem;
          background: #f9fafb;
          color: #111827;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .BoxField:focus {
          border-color: #14b8a6;
          box-shadow: 0 0 0 3px rgba(20,184,166,0.1);
        }
        .CurvedField {
          width: 100%;
          height: 40px;
          border-radius: 8px;
          border: 1.5px solid #e5e7eb;
          padding: 0 12px;
          font-size: 0.9rem;
          background: #f9fafb;
          color: #111827;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .CurvedField:focus {
          border-color: #14b8a6;
          box-shadow: 0 0 0 3px rgba(20,184,166,0.1);
        }
        .CategorySelect {
          flex: 1;
          height: 40px;
          border-radius: 8px 0 0 8px;
          border: 1.5px solid #e5e7eb;
          border-right: none;
          padding: 0 12px;
          font-size: 0.9rem;
          background: #f9fafb;
          color: #111827;
          outline: none;
          appearance: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .CategorySelect:focus {
          border-color: #14b8a6;
          box-shadow: 0 0 0 3px rgba(20,184,166,0.1);
        }
        .cp-textarea {
          width: 100%;
          resize: vertical;
          min-height: 110px;
          border-radius: 10px;
          border: 1.5px solid #e5e7eb;
          padding: 10px 14px;
          font-size: 0.9rem;
          line-height: 1.6;
          background: #f9fafb;
          color: #111827;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .cp-textarea:focus {
          border-color: #14b8a6;
          box-shadow: 0 0 0 3px rgba(20,184,166,0.1);
        }
        /* dark mode overrides */
        .cse-dark .BoxField,
        .cse-dark .CurvedField,
        .cse-dark .CategorySelect,
        .cse-dark .cp-textarea {
          background: #1e2d3d;
          color: #f3f4f6;
          border-color: #334155;
        }
        .cse-dark .BoxField:focus,
        .cse-dark .CurvedField:focus,
        .cse-dark .CategorySelect:focus,
        .cse-dark .cp-textarea:focus {
          border-color: #5be23d;
          box-shadow: 0 0 0 3px rgba(91,226,61,0.1);
        }
        .cse-dark .iconholder,
        .cse-dark .iconholder-select {
          background-color: #14b8a6;
        }
        .cse-dark .field-label {
          color: #9ca3af;
        }
        .cse-close-btn {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 32px;
          height: 32px;
          border-radius: 50%;
          border: none;
          background: transparent;
          cursor: pointer;
          color: #9ca3af;
          transition: background 0.2s, color 0.2s, transform 0.2s;
        }
        .cse-close-btn:hover {
          background: #fee2e2;
          color: #ef4444;
          transform: rotate(90deg);
        }
        .hidden { display: none; }
      `}</style>

      <div
        className={`relative w-[95%] md:w-[80%] lg:w-[65%] max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl p-4 md:p-8
          ${isDarkMode ? "cse-dark bg-[#1f2937] text-gray-100" : "bg-white text-gray-900"}`}
      >
        {/* Close Button */}
        <button onClick={onCancel} className="cse-close-btn absolute top-4 right-4">
          <X size={18} />
        </button>

        <h2 className="text-xl font-bold mb-1">
          {initialData?.id ? "Edit Sponsorship" : "Create Sponsorship"}
        </h2>
        {/* accent underline */}
        <div className={`h-[3px] w-12 rounded-full mb-6 ${isDarkMode ? "bg-[#5be23d]" : "bg-[#14b8a6]"}`} />

        <form onSubmit={submitHandler}>
          <div className="flex flex-col gap-6">
            <NameField name={name} setName={setName} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <DateField date={date} setDate={setDate} />
              <BudgetField budget={budget} setBudget={setBudget} />
            </div>

            <div className="flex flex-col md:flex-row gap-6">
              <EventField Event={Event} setEvent={setEvent} />
              <EventReachField reach={reach} setReach={setReach} />
            </div>

            <DescriptionField Des={Des} setDes={setDes} />

            <div className="flex flex-col md:flex-row gap-8 mt-2">
              <ImageUpload image={image} setImage={setImage} />
              <DocumentUpload documents={documents} setDocuments={setDocuments} />
            </div>

            {/* Success message */}
            {showSuccess && (
              <div className="bg-[#4EBE81] text-white p-4 rounded-xl text-center font-bold shadow-lg animate-bounce">
                Proposal Created Successfully!
              </div>
            )}

            {/* Error message */}
            {formError && (
              <div className="bg-red-50 text-red-500 border border-red-200 p-3 rounded-xl text-center font-semibold">
                {formError}
              </div>
            )}

            <div className="flex flex-col md:flex-row md:justify-end gap-3 mt-4">
              <button
                type="button"
                onClick={onCancel}
                className={`font-medium py-2 px-10 rounded-full border transition-all hover:scale-105 active:scale-95 ${isDarkMode ? "border-[#5be23d] text-[#5be23d] hover:bg-[#5be23d]/10" : "border-[#003d52] text-[#003d52] hover:bg-[#003d52]/5"}`}
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex items-center justify-center gap-2 font-medium py-2 px-10 rounded-full transition-all shadow-md hover:scale-105 hover:shadow-lg active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed ${isDarkMode ? "bg-[#5be23d] text-black" : "bg-[#003d52] text-white"}`}
              >
                <Send size={14} />
                {isSubmitting ? "Posting..." : (initialData?.id ? "Update" : "Post")}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default CreateSponEvent;
