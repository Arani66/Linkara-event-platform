import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import { Clock } from 'lucide-react';
import { Locate } from 'lucide-react';
import { ChevronDown } from "lucide-react";
import { MailCheck } from 'lucide-react';
import { Image } from 'lucide-react';
import { Book } from 'lucide-react';
import { PersonStanding } from 'lucide-react';
import { X } from 'lucide-react';
import { Send } from 'lucide-react';
import { useTheme } from "../App";
import { createPortal } from 'react-dom';
import { LinkIcon, TagIcon } from 'lucide-react';
import { useEffect, useRef } from 'react';


type NameFieldprops = {
  name: string;
  setName: React.Dispatch<React.SetStateAction<string>>;
}
type DateFieldprops = {
  date: Date;
  setDate: React.Dispatch<React.SetStateAction<Date>>;
}

type TimeFieldprops = {
  Time: string;
  setTime: React.Dispatch<React.SetStateAction<string>>;
}
type LocationFieldprops = {
  Location: string;
  setLocation: React.Dispatch<React.SetStateAction<string>>;
}
type AccessFieldprops = {
  Access: string;
  setAccess: React.Dispatch<React.SetStateAction<string>>;
}
type DescriptionFieldprops = {
  Des: string;
  setDes: React.Dispatch<React.SetStateAction<string>>;
}
type EventFieldprops = {
  Event: string;
  setEvent: React.Dispatch<React.SetStateAction<string>>;
}

type DocumentFieldProps = {
  documents: (File | null)[];
  setDocuments: React.Dispatch<React.SetStateAction<(File | null)[]>>;
};

type DocumentUploadProps = {
  documents: (File | null)[];
  setDocuments: React.Dispatch<
    React.SetStateAction<(File | null)[]>
  >;
};
type ImageUploadProps = {
  image: (File | null)[];
  setImage: React.Dispatch<React.SetStateAction<(File | null)[]>>;
}

type EmailFieldProps = {
  email: string;
  setEmail: React.Dispatch<React.SetStateAction<string>>
}


type FieldNameProps = {
  fieldName: string;
  setFieldName: React.Dispatch<React.SetStateAction<string>>;
}

type FieldLinkProps = {
  fieldLink: string;
  setFieldLink: React.Dispatch<React.SetStateAction<string>>;
}

function FieldNameField({ fieldName, setFieldName }: FieldNameProps) {
  return (
    <div className='gap-2 flex flex-col'>
      <p className='field-label'>LINK NAME</p>
      <div className='flex items-center'>
        <div className='iconholder'>
          <TagIcon color='white' size={18} />
        </div>
        <input
          type='text'
          name="field_name"
          className="BoxField"
          placeholder="e.g. Register Here"
          value={fieldName}
          onChange={(e) => setFieldName(e.target.value)}
        />
      </div>
    </div>
  );
}

function FieldLinkField({ fieldLink, setFieldLink }: FieldLinkProps) {
  return (
    <div className='gap-2 flex flex-col'>
      <p className='field-label'>LINK URL</p>
      <div className='flex items-center'>
        <div className='iconholder'>
          <LinkIcon color='white' size={18} />
        </div>
        <input
          type='url'
          name="field_link"
          className="BoxField"
          placeholder="e.g. https://forms.google.com/..."
          value={fieldLink}
          onChange={(e) => setFieldLink(e.target.value)}
        />
      </div>
    </div>
  );
}


function EmailField({ email, setEmail }: EmailFieldProps) {
  return (
    <div className='gap-2 flex flex-col'>
      <p className='field-label'>EMAIL</p>
      <div className='flex items-center'>
        <div className='iconholder'>
          <MailCheck color='white' size={16} className='' />
        </div>
        <input type='email' className="BoxField" value={email} onChange={(e) => setEmail(e.target.value)} placeholder='your@email.com' />
      </div>
    </div>
  )
}

export function ImageUpload({ image, setImage }: ImageUploadProps) {
  const { isDarkMode } = useTheme();

  const handleChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const updatedImages = [...image];
    updatedImages[index] = file;
    setImage(updatedImages);
  };

  return (
    <div className="flex flex-col gap-4">
      <p className='field-label'>IMAGE</p>
      <div className='flex flex-row gap-4'>
        {image.map((img, index) => (
          <label
            key={index}
            className={`flex h-20 w-20 md:h-28 md:w-28 cursor-pointer flex-col items-center justify-center rounded-xl text-center transition-all hover:scale-105 hover:shadow-md ${isDarkMode ? "bg-[#1e2d3d] border border-[#5be23d]/30" : "bg-gray-100 border border-gray-200"}`}
          >
            {img ? (
              <img
                src={URL.createObjectURL(img)}
                alt="preview"
                className="h-full w-full object-cover rounded-xl"
              />
            ) : (
              <Image color={isDarkMode ? "#5be23d" : "#14b8a6"} size={22} />
            )}

            <input
              type="file"
              name="image"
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
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const updatedDocs = [...documents];
    updatedDocs[index] = file;
    setDocuments(updatedDocs);
  };

  return (
    <div className="flex flex-col gap-4">
      <p className='field-label'>PDFs</p>
      <div className="flex flex-row gap-4">
        {documents.map((doc, index) => (
          <label
            key={index}
            className={`flex h-20 w-20 md:h-28 md:w-28 cursor-pointer flex-col items-center justify-center gap-1 rounded-xl text-center transition-all hover:scale-105 hover:shadow-md ${isDarkMode ? "bg-[#1e2d3d] border border-[#5be23d]/30" : "bg-gray-100 border border-gray-200"}`}
          >
            {doc ? (
              <>
                <span className="text-xs font-semibold px-1 truncate w-full text-center">
                  {doc.name}
                </span>
                <span className="text-xs text-gray-500">
                  {(doc.size / 1024).toFixed(1)} KB
                </span>
              </>
            ) : (
              <Book color={isDarkMode ? "#5be23d" : "#14b8a6"} size={22} />
            )}

            <input
              type="file"
              name="documents"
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
      <p className="field-label">CATEGORY</p>
      <div className="flex items-center">
        <select
          value={Event}
          name="category"
          onChange={(e) => setEvent(e.target.value)}
          className="CategorySelect"
        >
          <option value="">Select category</option>
          <option value="Music">Music</option>
          <option value="Sports">Sports</option>
          <option value="Technology">Technology</option>
          <option value="Art">Art</option>
          <option value="Environment">Environment</option>
          <option value="Business">Business</option>
          <option value="Dance">Dance</option>

        </select>
        <div className='iconholder-select'>
          <ChevronDown size={16} color='white' />
        </div>
      </div>
    </div>
  );
}

function NameField({ name, setName }: NameFieldprops) {
  return (
    <div className='gap-2 flex flex-col'>
      <p className='field-label'>HEADING</p>
      <input type='text' name="heading" className='CurvedField' value={name} onChange={(e) => setName(e.target.value)} placeholder='Event heading...' />
    </div>
  )
}

function DateField({ date, setDate }: DateFieldprops) {
  return (
    <div className='gap-2 flex flex-col'>
      <p className='field-label'>DATE</p>
      <div className='flex items-center'>
        <div className='iconholder'>
          <Calendar color='white' size={16} className='' />
        </div>
        <input type='date' className="BoxField" name="event_date" value={date.toISOString().split("T")[0]} onChange={(e) => setDate(new Date(e.target.value))} />
      </div>
    </div>
  )
}

function TimeField({ Time, setTime }: TimeFieldprops) {
  return (
    <div className='gap-2 flex flex-col'>
      <p className='field-label'>TIME</p>
      <div className='flex items-center'>
        <div className='iconholder'>
          <Clock color='white' size={16} className='' />
        </div>
        <input className="BoxField" name="event_time" type='time' value={Time} onChange={(e) => setTime(e.target.value)} />
      </div>
    </div>
  );
}

function LocationField({ Location, setLocation }: LocationFieldprops) {
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<any>(null);

  useEffect(() => {
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    if (!apiKey || !inputRef.current) return;

    // Check if script already loaded
    if ((window as any).google?.maps?.places) {
      initAutocomplete();
      return;
    }

    // Load Google Maps script
    const existingScript = document.getElementById('google-maps-script');
    if (!existingScript) {
      const script = document.createElement('script');
      script.id = 'google-maps-script';
      script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places`;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
      script.onload = () => initAutocomplete();
    }

    function initAutocomplete() {
      if (!inputRef.current) return;
      autocompleteRef.current = new (window as any).google.maps.places.Autocomplete(
        inputRef.current,
        {
          types: ['geocode', 'establishment'],
          fields: ['formatted_address', 'name'],
        }
      );

      autocompleteRef.current.addListener('place_changed', () => {
        const place = autocompleteRef.current.getPlace();
        if (place.formatted_address) {
          setLocation(place.formatted_address);
        } else if (place.name) {
          setLocation(place.name);
        }
      });
    }
  }, []);

  return (
    <div className='gap-2 flex flex-col'>
      <p className='field-label'>LOCATION</p>
      <div className='flex items-center'>
        <div className='iconholder'>
          <Locate color='white' size={16} className='' />
        </div>
        <input
          ref={inputRef}
          className="BoxField"
          name="location"
          type='text'
          value={Location}
          placeholder='Search for a location...'
          onChange={(e) => setLocation(e.target.value)}
        />
      </div>
    </div>
  );
}

function AccessField({ Access, setAccess }: AccessFieldprops) {
  return (
    <div className='gap-3 flex flex-col'>
      <p className='field-label'>ACCESS</p>
      <div className='flex gap-6'>
        <label className='ce-radio-label'>
          <input type="radio" name="access_type" value="Public" checked={Access === 'Public'} onChange={(e) => setAccess(e.target.value)} className='ce-radio' />
          PUBLIC
        </label>
        <label className='ce-radio-label'>
          <input type="radio" name="access_type" value="Private" checked={Access === 'Private'} onChange={(e) => setAccess(e.target.value)} className='ce-radio' />
          PRIVATE
        </label>
      </div>
    </div>
  );
}

function DescriptionField({ Des, setDes }: DescriptionFieldprops) {
  return (
    <div className='gap-2 flex flex-col'>
      <p className='field-label'>DESCRIPTION</p>
      <textarea name="description" className='cp-textarea' value={Des} onChange={(e) => setDes(e.target.value)} placeholder='Describe your event...' />
    </div>
  )
}

type CreateEventProps = {
  isOpen: boolean;
  communityId: number | string;
  onSubmit: (data: any) => void;
  onCancel: () => void;
  initialData?: {
    id?: number;
    heading?: string;
    event_date?: string;
    event_time?: string;
    location?: string;
    access_type?: string;
    category?: string;
    description?: string;
    field_name?: string;
    field_link?: string;
  };
}

function CreateEvent({ isOpen, onSubmit, onCancel, initialData, communityId }: CreateEventProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isDarkMode } = useTheme();
  const [name, setName] = useState<string>(initialData?.heading || '');
  const [date, setDate] = useState<Date>(initialData?.event_date ? new Date(initialData.event_date) : new Date());
  const [Time, setTime] = useState<string>(initialData?.event_time || '');
  const [Location, setLocation] = useState<string>(initialData?.location || '');
  const [Access, setAccess] = useState<string>(initialData?.access_type || 'Public');
  const [Des, setDes] = useState<string>(initialData?.description || '');
  const [Event, setEvent] = useState<string>(initialData?.category || '');
  const [documents, setDocuments] = useState<(File | null)[]>([null, null]);
  const [image, setImage] = useState<(File | null)[]>([null, null]);
  const [fieldName, setFieldName] = useState<string>(initialData?.field_name || '');
  const [fieldLink, setFieldLink] = useState<string>(initialData?.field_link || '');

  if (!isOpen) return null;

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      alert("Please enter a heading for the event");
      return;
    }
    if (!Time) {
      alert("Please select a time for the event");
      return;
    }
    if (!Location.trim()) {
      alert("Please enter a location for the event");
      return;
    }
    if (!Event) {
      alert("Please select a category for the event");
      return;
    }
    if (!Access) {
      alert("Please select Public or Private for the event");
      return;
    }
    if (!Des.trim() || Des.trim() === "Describe your event here") {
      alert("Please enter a description for the event");
      return;
    }
    setIsSubmitting(true);

    const formData = new FormData();
    formData.append("heading", name);
    formData.append("event_date", date.toISOString().split("T")[0]);
    formData.append("event_time", Time);
    formData.append("location", Location);
    formData.append("access_type", Access);
    formData.append("category", Event);
    formData.append("description", Des);
    formData.append("community_id", communityId.toString());
    formData.append("field_name", fieldName);
    formData.append("field_link", fieldLink);

    image.forEach((img) => { if (img) formData.append("image", img); });
    documents.forEach((doc) => { if (doc) formData.append("documents", doc); });

    try {
      const url = initialData?.id
        ? `http://localhost:5001/api/events1/${initialData.id}`
        : "http://localhost:5001/api/events1";

      const method = initialData?.id ? "PUT" : "POST";

      const user = JSON.parse(localStorage.getItem('user') || '{}');
      const token = user.token || localStorage.getItem('token');

      const response = await fetch(url, {
        method,
        body: formData,
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      if (!response.ok) {
        const errorData = await response.text();
        console.log("Backend error response:", errorData);
        throw new Error("Failed to save event");
      }

      const data = await response.json();
      console.log("Event saved:", data);

      onSubmit({ caption: name, label: '', link: '', image, documents });
    } catch (error) {
      console.error("Error saving event:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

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
        .ce-radio-label {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 0.78rem;
          font-weight: 600;
          letter-spacing: 0.06em;
          cursor: pointer;
          color: #374151;
        }
        .ce-radio {
          accent-color: #003d52;
          width: 15px;
          height: 15px;
          cursor: pointer;
        }
        /* dark mode overrides */
        .ce-dark .BoxField,
        .ce-dark .CurvedField,
        .ce-dark .CategorySelect,
        .ce-dark .cp-textarea {
          background: #1e2d3d !important;
          color: #f3f4f6 !important;
          border-color: #334155 !important;
        }
        .ce-dark .BoxField:focus,
        .ce-dark .CurvedField:focus,
        .ce-dark .CategorySelect:focus,
        .ce-dark .cp-textarea:focus {
          border-color: #5be23d;
          box-shadow: 0 0 0 3px rgba(91,226,61,0.1);
        }
        .ce-dark .iconholder,
        .ce-dark .iconholder-select {
          background-color: #14b8a6;
        }
        .ce-dark .field-label {
          color: #9ca3af;
        }
        .ce-dark .ce-radio-label {
          color: #d1d5db;
        }
        .ce-dark .ce-radio {
          accent-color: #5be23d;
        }
        .ce-close-btn {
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
        .pac-container {
          z-index: 99999 !important;
          border-radius: 8px;
          box-shadow: 0 4px 20px rgba(0,0,0,0.15);
        }
        .ce-close-btn:hover {
          background: #fee2e2;
          color: #ef4444;
          transform: rotate(90deg);
        }
        .hidden { display: none; }
      `}</style>

      <div className={`relative 
        w-[95%] md:w-[80%] lg:w-[65%] 
        max-w-2xl 
        max-h-[90vh] md:max-h-[85vh]
        overflow-y-auto 
        rounded-2xl shadow-2xl 
        p-4 md:p-8
        ${isDarkMode ? "ce-dark bg-[#1f2937] text-gray-100" : "bg-white text-gray-900"}`}>

        {/* Close Button */}
        <button onClick={onCancel} className="ce-close-btn absolute top-4 right-4">
          <X size={18} />
        </button>

        <h2 className="text-xl font-bold mb-1">
          {initialData?.id ? "Edit Event" : "Create Event"}
        </h2>
        {/* accent underline */}
        <div className={`h-[3px] w-12 rounded-full mb-6 ${isDarkMode ? "bg-[#5be23d]" : "bg-[#14b8a6]"}`} />

        <form onSubmit={submitHandler}>
          <div className='flex flex-col gap-6'>
            <NameField name={name} setName={setName} />
            <div className="grid grid-cols-2 gap-4">
              <DateField date={date} setDate={setDate} />
              <TimeField Time={Time} setTime={setTime} />
            </div>
            <LocationField Location={Location} setLocation={setLocation} />
            <AccessField Access={Access} setAccess={setAccess} />
            <EventField Event={Event} setEvent={setEvent} />
            <DescriptionField Des={Des} setDes={setDes} />
            <FieldNameField fieldName={fieldName} setFieldName={setFieldName} />
            <FieldLinkField fieldLink={fieldLink} setFieldLink={setFieldLink} />

            <div className="flex flex-col md:flex-row gap-8 mt-2">
              <ImageUpload image={image} setImage={setImage} />
              <DocumentUpload documents={documents} setDocuments={setDocuments} />
            </div>

            <div className='flex flex-col md:flex-row md:justify-end gap-3 mt-4'>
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
                {isSubmitting ? "Saving..." : initialData?.id ? "Update" : "Post"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}

export default CreateEvent;
