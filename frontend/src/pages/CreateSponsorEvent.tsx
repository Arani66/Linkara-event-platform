import React, { useState } from "react";
import { Calendar } from "lucide-react";
import { Clock } from "lucide-react";
import { Locate } from "lucide-react";
import { ChevronDown } from "lucide-react";
import { DollarSign } from "lucide-react";
import { MailCheck } from "lucide-react";
import { Image } from "lucide-react";
import { Book } from "lucide-react";
import { red } from "@mui/material/colors";
import { use } from "framer-motion/client";
import { PersonStanding } from "lucide-react";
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

type TimeFieldprops = {
  Time: string;
  setTime: React.Dispatch<React.SetStateAction<string>>;
};
type LocationFieldprops = {
  Location: string;
  setLocation: React.Dispatch<React.SetStateAction<string>>;
};
type AccessFieldprops = {
  Access: string;
  setAccess: React.Dispatch<React.SetStateAction<string>>;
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
type EmailFieldProps = {
  email: string;
  setEmail: React.Dispatch<React.SetStateAction<string>>;
};
type EventReachFieldProps = {
  reach: string;
  setReach: React.Dispatch<React.SetStateAction<string>>;
};
function EventReachField({ reach, setReach }: EventReachFieldProps) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="font-bold">EVENT REACH</p>
      <div className="flex items-center">
        <div className="iconholder">
          <PersonStanding color="white" size={18} className="" />
        </div>
        <input
          type="text"
          className="BoxField"
          value={reach}
          onChange={(e) => setReach(e.target.value)}
        />
      </div>
    </div>
  );
}
function EmailField({ email, setEmail }: EmailFieldProps) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="font-bold">EMAIL</p>
      <div className="flex items-center">
        <div className="iconholder">
          <MailCheck color="white" size={18} className="" />
        </div>
        <input
          type="email"
          className="BoxField"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
    </div>
  );
}
function BudgetField({ budget, setBudget }: BudgetFieldProps) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="font-bold">BUDGET</p>
      <div className="flex items-center">
        <div className="iconholder">
          <DollarSign color="white" size={18} className="" />
        </div>
        <input
          type="Text"
          className="BoxField"
          value={budget}
          onChange={(e) => setBudget(e.target.value)}
        />
      </div>
    </div>
  );
}
export function ImageUpload({ image, setImage }: ImageUploadProps) {
  const { isDarkMode } = useTheme();
  // This handles user selecting a file
  const handleChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Copy the existing images array
    const updatedImages = [...image];
    updatedImages[index] = file; // replace the image at this index
    setImage(updatedImages);
  };

  // For each image in the array, render a clickable box
  return (
    <div className="flex flex-col gap-6">
      <p className="font-bold">IMAGE</p>
      <div className="flex flex-row gap-6">
        {image.map((img, index) => (
          <label
            key={index}
            className={`flex h-20 w-20 md:h-32 md:w-32 cursor-pointer flex-col items-center justify-center rounded-xl text-center hover:bg-gray-300 ${isDarkMode ? "bg-white" : "bg-gray-200"}`}
          >
            {/* Show preview if an image is selected */}
            {img ? (
              <img
                src={URL.createObjectURL(img)} // temporary preview URL
                alt="preview"
                className="h-full w-full object-cover rounded-xl"
              />
            ) : (
              // Show + sign if no image is selected yet
              <Image color={isDarkMode ? "#5be23d" : "#14b8a6"} />
            )}

            {/* Hidden file input */}
            <input
              type="file"
              accept="image/*"
              className="hidden"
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
    <div className="flex flex-col gap-6 ">
      <p className="font-bold">PDFs</p>
      <div className="flex flex-row gap-6 ">
        {documents.map((doc, index) => (
          <label
            key={index}
            className={`flex h-20 w-20 md:h-32 md:w-32 cursor-pointer flex-col items-center justify-center rounded-xl text-center hover:bg-gray-300 ${isDarkMode ? "bg-white" : "bg-gray-200"}`}
          >
            {doc ? (
              <>
                <span className="text-sm font-semibold">{doc.name}</span>
                <span className="text-xs text-gray-600">
                  {(doc.size / 1024).toFixed(1)} KB
                </span>
              </>
            ) : (
              <Book color={isDarkMode ? "#5be23d" : "#14b8a6"} />
            )}

            <input
              type="file"
              accept=".pdf,.doc,.docx"
              className="hidden"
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
      <p className="font-bold text-heading">CATEGORY</p>

      <div className="flex items-center ">
        {/* Icon Box */}

        {/* Select Field */}
        <select
          value={Event}
          onChange={(e) => setEvent(e.target.value)}
          className="CategorySelect"
        >
          <option value="">Select category</option>
          <option value="Music">Music</option>
          <option value="Sports">Sports</option>
          <option value="Tech">Tech</option>
          <option value="Dance">Dance</option>
          <option value="Entertainment">Entertainment</option>
        </select>
        <div className="iconholder-select">
          <ChevronDown size={18} color="white" />
        </div>
      </div>
    </div>
  );
}
function NameField({ name, setName }: NameFieldprops) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="font-bold ">HEADING</p>
      <input
        type="text"
        className="CurvedField"
        value={name}
        onChange={(e) => setName(e.target.value)}
      />
    </div>
  );
}
function DateField({ date, setDate }: DateFieldprops) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="font-bold">DATE</p>
      <div className="flex items-center">
        <div className="iconholder">
          <Calendar color="white" size={18} className="" />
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
function TimeField({ Time, setTime }: TimeFieldprops) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="font-bold">TIME</p>
      <div className="flex items-center">
        <div className="iconholder">
          <Clock color="white" size={18} className="" />
        </div>
        <input
          className="BoxField"
          type="time"
          value={Time}
          onChange={(e) => setTime(e.target.value)}
        />
      </div>
    </div>
  );
}
function LocationField({ Location, setLocation }: LocationFieldprops) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="font-bold">LOCATION</p>
      <div className="flex items-center">
        <div className="iconholder">
          <Locate color="white" size={18} className="" />
        </div>
        <input
          className="BoxField"
          type="text"
          value={Location}
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>
    </div>
  );
}
function AccessField({ Access, setAccess }: AccessFieldprops) {
  return (
    <div className="gap-2 flex flex-reverse">
      <label>
        <input
          type="radio"
          name="category"
          value="Public"
          checked={Access === "Public"}
          onChange={(e) => setAccess(e.target.value)}
        />
        PUBLIC
      </label>
      <label>
        <input
          type="radio"
          name="category"
          value="Private"
          checked={Access === "Private"}
          onChange={(e) => setAccess(e.target.value)}
        />
        PRIVATE
      </label>
    </div>
  );
}
function DescriptionField({ Des, setDes }: DescriptionFieldprops) {
  return (
    <div className="gap-2 flex flex-col">
      <p className="font-bold">DESCRIPTION</p>

      <textarea value={Des} onChange={(e) => setDes(e.target.value)} />
    </div>
  );
}
// ADDED: initialData prop to hold the data we want to edit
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
  const [Time, setTime] = useState<string>("");
  const [Location, setLocation] = useState<string>("");
  const [Access, setAccess] = useState<string>("Public");
  const [Des, setDes] = useState<string>("");
  const [Event, setEvent] = useState<string>("");
  const [documents, setDocuments] = useState<(File | null)[]>([null, null]);
  const [image, setImage] = useState<(File | null)[]>([null, null]);
  const [budget, setBudget] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [reach, setReach] = useState<string>("");

  // UI States
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string>("");

  // ADDED: Automatically fill the form if we are editing!
  React.useEffect(() => {
    if (initialData) {
      setName(initialData.title || "");
      setDes(initialData.description || "");
      setEvent(initialData.category || "");
      setLocation(initialData.location || "");
      setBudget(initialData.budget_required?.toString() || "");
      setDate(
        initialData.event_date ? new Date(initialData.event_date) : new Date(),
      );
      setTime(initialData.event_time || "");
      setEmail(initialData.contact_email || "");
      setReach(initialData.event_reach || "");
      setAccess(initialData.visibility || "Public");
      // We leave images/pdfs empty so they don't get overwritten unless the user uploads a new one
      setImage([null, null]);
      setDocuments([null, null]);
    } else {
      // Reset everything if it's a brand new creation
      setName("");
      setDes("");
      setEvent("");
      setLocation("");
      setBudget("");
      setDate(new Date());
      setTime("");
      setEmail("");
      setReach("");
      setAccess("Public");
      setImage([null, null]);
      setDocuments([null, null]);
    }
  }, [initialData, isOpen]);

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();

    // Clear any old errors when they try again
    setFormError("");

    // The Bouncer: Check for empty required fields!
    if (!name || !Event || !Location || !budget || !email) {
      setFormError(
        "Please fill in all required fields (Heading, Category, Location, Budget, and Email).",
      );
      return; // Stop the function right here! Don't talk to the backend.
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    if (isSubmitting) return;
    setIsSubmitting(true);

    console.log("Form Submitted! Packaging data...");

    // ✅ Create FormData to send files
    const formData = new FormData();

    // Add text fields
    formData.append("title", name);
    formData.append("description", Des);
    formData.append("category", Event);
    formData.append("location", Location);
    formData.append("budget_required", budget);
    formData.append("event_date", date.toISOString().split("T")[0]);
    formData.append("contact_email", email);
    formData.append("event_reach", reach);
    formData.append("visibility", Access);
    if (Time) formData.append("event_time", Time);

    // ✅ Add image file (first one only)
    if (image[0]) {
      formData.append("image", image[0]);
      console.log("📸 Adding image:", image[0].name);
    }

    // ✅ Add PDF file (first one only)
    if (documents[0]) {
      formData.append("pdf", documents[0]);
      console.log("📄 Adding PDF:", documents[0].name);
    }

    try {
      // ✅ SWITCH: Update if editing, Create if new!
      if (initialData?.id) {
        // Assuming your API file has an update function setup!
        await sponsorshipAPI.updateWithFiles(initialData.id, formData);
      } else {
        await sponsorshipAPI.createWithFiles(formData);
      }

      setShowSuccess(true);

      setTimeout(() => {
        setShowSuccess(false);
        setIsSubmitting(false);
        onSubmit(); // ✅ Call onSubmit to tell the parent to refresh the data!
      }, 2000);
    } catch (error) {
      console.error("Failed to save event:", error);
      alert("Error saving event. Check the console!");
      setIsSubmitting(false);
    }
  };
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div
        className={`relative w-[95%] md:w-[80%] lg:w-[70%] max-w-5xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl p-4 md:p-8 
          ${isDarkMode ? "bg-[#1f2937] text-gray-100" : "bg-white text-gray-900"}`}
      >
        <button
          onClick={onCancel}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500"
        >
          ✕
        </button>
        <h2 className="text-2xl font-bold mb-6">Create Event</h2>

        <form onSubmit={submitHandler}>
          <div className="flex flex-col gap-8">
            <NameField name={name} setName={setName} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <DateField date={date} setDate={setDate} />
              <TimeField Time={Time} setTime={setTime} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <LocationField Location={Location} setLocation={setLocation} />
              <BudgetField budget={budget} setBudget={setBudget} />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <EmailField email={email} setEmail={setEmail} />
            </div>

            <div className="flex flex-col md:flex-row gap-8">
              <EventField Event={Event} setEvent={setEvent} />
              <div className="flex flex-col gap-2">
                <p className="font-bold">VISIBILITY</p>
                <AccessField Access={Access} setAccess={setAccess} />
              </div>
            </div>

            <DescriptionField Des={Des} setDes={setDes} />
            <EventReachField reach={reach} setReach={setReach} />
            <ImageUpload image={image} setImage={setImage} />
            <DocumentUpload documents={documents} setDocuments={setDocuments} />

            {showSuccess && (
              <div className="bg-[#4EBE81] text-white p-4 rounded-xl text-center font-bold shadow-lg animate-bounce">
                Proposal Created Successfully!
              </div>
            )}

            {/* Display the error message if it exists */}
            {formError && (
              <div className="bg-red-50 text-red-500 border border-red-200 p-3 rounded-xl text-center font-semibold mt-4">
                {formError}
              </div>
            )}

            <div className="flex justify-end gap-4 mt-8">
              <button
                type="button"
                onClick={onCancel}
                className="px-8 py-2 rounded-full border border-gray-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className={`px-10 py-2 rounded-full font-bold text-white transition-all 
                          ${isSubmitting ? "bg-gray-400" : "bg-[#04445F] hover:bg-[#4EBE81]"}`}
              >
                {isSubmitting ? "Posting..." : "Post"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
export default CreateSponEvent;
