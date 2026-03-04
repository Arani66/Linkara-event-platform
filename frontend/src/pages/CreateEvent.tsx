import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import {Clock} from 'lucide-react';
import {Locate} from 'lucide-react';
import { ChevronDown } from "lucide-react";
import {DollarSign} from "lucide-react";
import { MailCheck } from 'lucide-react';
import {Image} from 'lucide-react';
import {Book} from 'lucide-react';
import { red } from '@mui/material/colors';
import { use } from 'framer-motion/client';
import {PersonStanding} from 'lucide-react';
import { useTheme } from "../App"; 
import { createPortal } from 'react-dom'; 


type NameFieldprops={
    name:string;
    setName:React.Dispatch<React.SetStateAction<string>>;
}
type DateFieldprops={
    date:Date;
    setDate:React.Dispatch<React.SetStateAction<Date>>;
} 

type TimeFieldprops={
    Time:string;
    setTime:React.Dispatch<React.SetStateAction<string>>;
}
type LocationFieldprops={
    Location:string;
    setLocation:React.Dispatch<React.SetStateAction<string>>;
}
type AccessFieldprops={
    Access:string;
    setAccess:React.Dispatch<React.SetStateAction<string>>;
}
type DescriptionFieldprops={
    Des:string;
    setDes:React.Dispatch<React.SetStateAction<string>>;
}
type EventFieldprops={
    Event:string;
    setEvent:React.Dispatch<React.SetStateAction<string>>;
}

type DocumentFieldProps={
    documents:(File|null)[];
    setDocuments:React.Dispatch<React.SetStateAction<(File|null)[]>>;
};
    
type DocumentUploadProps = {
  documents: (File | null)[];
  setDocuments: React.Dispatch<
    React.SetStateAction<(File | null)[]>
  >;
};
type ImageUploadProps={
  image:(File|null)[];
  setImage:React.Dispatch<React.SetStateAction<(File|null)[]>>;
}

type EmailFieldProps={
  email:string;
  setEmail:React.Dispatch<React.SetStateAction<string>>
}


function EmailField({email,setEmail}:EmailFieldProps){
  

  return(<div className='gap-2 flex flex-col'>
            
            <p className='font-bold'>EMAIL</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <MailCheck color='white' size={18} className=''/>
            </div>
            <input type='email' className="BoxField" value={email} onChange={(e)=>setEmail(e.target.value)} />
            </div>
            </div>)
}

export function ImageUpload({ image, setImage }: ImageUploadProps) {
  const { isDarkMode } = useTheme();
  // This handles user selecting a file
  const handleChange = (
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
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
      <p className='font-bold'>IMAGE</p>
      <div className='flex flex-row gap-6'>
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
    <div className="flex flex-col gap-6 ">
      <p className='font-bold'>PDFs</p>
      <div className="flex flex-row gap-6 ">
      {documents.map((doc, index) => (
        <label
          key={index}
          className={`flex h-20 w-20 md:h-32 md:w-32 cursor-pointer flex-col items-center justify-center rounded-xl text-center hover:bg-gray-300 ${isDarkMode ? "bg-white" : "bg-gray-200"}`}
        >
          {doc ? (
            <>
              <span className="text-sm font-semibold">
                {doc.name}
              </span>
              <span className="text-xs text-gray-600">
                {(doc.size / 1024).toFixed(1)} KB
              </span>
            </>
          ) : (
            <Book color={isDarkMode ? "#5be23d" : "#14b8a6"} />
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

function EventField({Event,setEvent}:EventFieldprops){
    return(
     <div className="flex flex-col gap-2 w-full max-w-sm">
      <p className="font-bold text-heading">CATEGORY</p>

      <div className="flex items-center ">
        {/* Icon Box */}
      

        {/* Select Field */}
        <select
          value={Event}
          name="category"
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
        <div className='iconholder-select'>
          <ChevronDown size={18} color='white'  />
        </div>
      </div>
    </div>
    );
}
function NameField({name,setName}:NameFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            
            <p className='font-bold '>HEADING</p>
            <input type='text' name="heading" className='CurvedField' value={name} onChange={(e)=>setName(e.target.value)} />
        </div>
    )
}
function DateField({date,setDate}:DateFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            
            <p className='font-bold'>DATE</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <Calendar color='white' size={18} className=''/>
            </div>
            <input type='date' className="BoxField" name="event_date" value={date.toISOString().split("T")[0]} onChange={(e)=>setDate(new Date(e.target.value))} />
            </div>
            

        </div>
    )
}
function TimeField({Time,setTime}:TimeFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            <p className='font-bold'>TIME</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <Clock color='white' size={18} className=''/>
            </div>
            <input className="BoxField" name="event_time" type='time' value={Time} onChange={(e)=>setTime(e.target.value)} />
            </div>
        </div>
    );
}
function LocationField({Location,setLocation}:LocationFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            <p className='font-bold'>LOCATION</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <Locate color='white' size={18} className=''/>
            </div>
            <input className="BoxField" name="location"  type='text' value={Location} onChange={(e)=>setLocation(e.target.value)} />
            </div>
        </div>

    )
}
function AccessField({Access,setAccess}:AccessFieldprops){
    return(
        <div className='gap-2 flex flex-reverse'>
            <label >
                <input type="radio" name="access_type" value="Public" checked={Access==='Public'} onChange={(e)=>setAccess(e.target.value)} />
                PUBLIC
            </label>
             <label >
                <input type="radio" name="access_type" value="Private" checked={Access==='Private'} onChange={(e)=>setAccess(e.target.value)} />
                PRIVATE
            </label>

        </div>

    );
}
function DescriptionField({Des,setDes}:DescriptionFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            <p className='font-bold'>DESCRIPTION</p>
            
            <textarea name="description"  value={Des} onChange={(e)=>setDes(e.target.value)} />
        </div>
    )
}
type CreateEventProps = {
  isOpen: boolean;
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
  };
}

// ✅ ONE single function declaration
function CreateEvent({ isOpen, onSubmit, onCancel, initialData }: CreateEventProps) {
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
    formData.append("community_id", "1");

    image.forEach((img) => { if (img) formData.append("image", img); });
    documents.forEach((doc) => { if (doc) formData.append("documents", doc); });

    try {
      const url = initialData?.id
        ? `http://localhost:5001/api/events1/${initialData.id}`
        : "http://localhost:5001/api/events1";

      const method = initialData?.id ? "PUT" : "POST";

      const response = await fetch(url, { method, body: formData });
      if (!response.ok) {
      const errorData = await response.text();
      console.log("Backend error response:", errorData);
      throw new Error("Failed to save event");
      }
      if (!response.ok) throw new Error("Failed to save event");

      const data = await response.json();
      console.log("Event saved:", data);

      onSubmit({ caption: name, label: '', link: '', image, documents });
    } catch (error) {
      console.error("Error saving event:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className={`relative 
        w-[95%] md:w-[80%] lg:w-[70%] 
        max-w-5xl 
        max-h-[90vh] md:max-h-[85vh]
        overflow-y-auto 
        rounded-xl shadow-2xl 
        p-4 md:p-8
        animate-in fade-in zoom-in duration-200 
        ${isDarkMode ? "bg-[#1f2937] text-gray-100" : "bg-white text-gray-900"}`}>
        
        <button onClick={onCancel} className="absolute top-4 right-4 text-gray-500 hover:text-black">
          ✕
        </button>

        <h2 className="text-2xl font-bold mb-6">
          {initialData?.id ? "Edit Event" : "Create Event"}
        </h2>

        <form onSubmit={submitHandler}>
          <div className='flex flex-col gap-8'>
            <NameField name={name} setName={setName} />
            <div className="grid grid-cols-2 gap-4">
              <DateField date={date} setDate={setDate} />
              <TimeField Time={Time} setTime={setTime} />
            </div>
            <LocationField Location={Location} setLocation={setLocation} />
            <AccessField Access={Access} setAccess={setAccess} />
            <EventField Event={Event} setEvent={setEvent} />
            <DescriptionField Des={Des} setDes={setDes} />
            <DocumentUpload documents={documents} setDocuments={setDocuments} />
            <ImageUpload image={image} setImage={setImage} />
            
            <div className='flex flex-col md:flex-row md:justify-end gap-4 mt-8'>
              <button type="button" onClick={onCancel} className={`font-medium py-2 px-10 rounded-full transition-colors ${isDarkMode ? "bg-[#5be23d] text-white" : "bg-[#003d52] text-white"}`}>
                Cancel
              </button>
              <button type="submit" disabled={isSubmitting} className={`font-medium py-2 px-10 rounded-full transition-colors ${isDarkMode ? "bg-[#5be23d] text-white" : "bg-[#003d52] text-white"}`}>
                {isSubmitting ? "Saving..." : initialData?.id ? "Update" : "Post"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default CreateEvent;