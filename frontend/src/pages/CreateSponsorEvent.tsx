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
import { sponsorshipAPI } from '../api/sponsorships.api';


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
type BudgetFieldProps={
  budget:string;
  setBudget:React.Dispatch<React.SetStateAction<string>>
}
type DeadlineFieldProps={
  deadline:Date;
  setDead:React.Dispatch<React.SetStateAction<Date>>
}
type EmailFieldProps={
  email:string;
  setEmail:React.Dispatch<React.SetStateAction<string>>
}
type EventReachFieldProps={
  reach:string;
  setReach:React.Dispatch<React.SetStateAction<string>>
}
function EventReachField({reach,setReach}:EventReachFieldProps){
  return(
    <div className='gap-2 flex flex-col'>
    <p className='font-bold'>EVENT REACH</p>
    <div className='flex items-center'>
    <div className='iconholder'>
    <PersonStanding color='white' size={18} className=''/>
    </div>
    <input type='text' className='BoxField' value={reach} onChange={(e)=>setReach(e.target.value)}/>
    </div>
    </div>
  )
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
function DeadLine({deadline,setDead}:DeadlineFieldProps){
  return( <div className='gap-2 flex flex-col'>
            
            <p className='font-bold'>DEADLINE</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <Calendar color='white' size={18} className=''/>
            </div>
            <input type='date' className="BoxField" value={deadline.toISOString().split("T")[0]} onChange={(e)=>setDead(new Date(e.target.value))} />
            </div>
            

        </div>)
}
function BudgetField({budget,setBudget}:BudgetFieldProps){
  return(
    <div className='gap-2 flex flex-col'>
            
            <p className='font-bold'>BUDGET</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <DollarSign color='white' size={18} className=''/>
            </div>
            <input type='Text' className="BoxField" value={budget} onChange={(e)=>setBudget(e.target.value)} />
            </div>
            

        </div>

  );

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
            <input type='text' className='CurvedField' value={name} onChange={(e)=>setName(e.target.value)} />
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
            <input type='date' className="BoxField" value={date.toISOString().split("T")[0]} onChange={(e)=>setDate(new Date(e.target.value))} />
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
            <input className="BoxField" type='time' value={Time} onChange={(e)=>setTime(e.target.value)} />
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
            <input className="BoxField" type='text' value={Location} onChange={(e)=>setLocation(e.target.value)} />
            </div>
        </div>

    )
}
function AccessField({Access,setAccess}:AccessFieldprops){
    return(
        <div className='gap-2 flex flex-reverse'>
            <label >
                <input type="radio" name="category" value="Public" checked={Access==='Public'} onChange={(e)=>setAccess(e.target.value)} />
                PUBLIC
            </label>
             <label >
                <input type="radio" name="category" value="Private" checked={Access==='Private'} onChange={(e)=>setAccess(e.target.value)} />
                PRIVATE
            </label>

        </div>

    );
}
function DescriptionField({Des,setDes}:DescriptionFieldprops){
    return(
        <div className='gap-2 flex flex-col'>
            <p className='font-bold'>DESCRIPTION</p>
            
            <textarea  value={Des} onChange={(e)=>setDes(e.target.value)} />
        </div>
    )
}
type CreateEventSponProps={
  isOpen:boolean;
  onSubmit:(data:{
    caption:string;
    label:string;
    link:string;
    image:(File|null)[];
    documents:(File|null)[];
  })=>void;
  onCancel:()=>void;
}
function CreateSponEvent({isOpen,onSubmit,onCancel}:CreateEventSponProps) {
    const { isDarkMode } = useTheme();
    const [name,setName]=useState<string>('');
    const[date,setDate]=useState<Date>(new Date());
    const[Time,setTime]=useState<string>('');
    const[Location,setLocation]=useState<string>('');
    const[Access,setAccess]=useState<string>('Public');
    const[Des,setDes]=useState<string>('Describe your event here ');
    const[Event,setEvent]=useState<string>('');
    const[documents,setDocuments]=useState<(File | null)[]>([null, null]);
    const[image,setImage]=useState<(File|null)[]>([null, null]);
    const[budget,setBudget]=useState<string>('');
    const[deadline,setDead]=useState<Date>(new Date());
    const[email,setEmail]=useState<string>('Enter the contact email here');
    const[reach,setReach]=useState<string>('Enter the expected reach here');
    const [showSuccess, setShowSuccess] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

  const submitHandler = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Stop the user from clicking twice!
    if (isSubmitting) return; 
    
    // Freeze the form immediately
    setIsSubmitting(true);
    console.log("Form Submitted! Packaging data...");

    const formDataForDatabase = {
      community_id: 1, // hardcoded for now, but you can make this dynamic based on the logged-in user's community
      title: name,
      description: Des,
      category: Event, 
      location: Location,
      budget_required: parseFloat(budget) || 0, 
      event_date: date.toISOString().split("T")[0], 
      deadline: deadline.toISOString().split("T")[0],
      visibility: Access, 
      image_url: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678" // Placeholder image URL, replace with actual upload logic
    };

    try {
      // Throw the package at the backend. Wait for the real database success!
      await sponsorshipAPI.create(formDataForDatabase);
      
      // Show the banner! 
      setShowSuccess(true); 
      
      // Wait 2 seconds, wipe everything clean, and close!
      setTimeout(() => {
        // --- THE FORM WIPERS ---
        setName('');
        setDate(new Date());
        setTime('');
        setLocation('');
        setAccess('Public');
        setDes('');
        setEvent('');
        setBudget('');
        setDead(new Date());
        setEmail('');
        setReach('');
        setDocuments([null, null]);
        setImage([null, null]);

        setShowSuccess(false);  // Turn off banner for next time
        setIsSubmitting(false); // Unfreeze button for next time
        onCancel();             // Close the modal
      }, 2000); 

    } catch (error) {
      console.error("Failed to create event:", error);
      alert("Error creating event. Check the console!");
      setIsSubmitting(false); // Unfreeze so they can try again
    }
  };
            
      return(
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
        
        {/* Close Button */}
        <button 
          onClick={onCancel}
          className="absolute top-4 right-4 text-gray-500 hover:text-black"
        >
          ✕
        </button>

        <h2 className="text-2xl font-bold mb-6">Create Event</h2>

        <form onSubmit={submitHandler}>
          <div className='flex flex-col gap-8'>
            <NameField name={name} setName={setName} />
            <div className="grid grid-cols-2 gap-4">
               <DateField date={date} setDate={setDate} />
               <TimeField Time={Time} setTime={setTime} />
            </div>
            <LocationField Location={Location} setLocation={setLocation} />
            <BudgetField budget={budget} setBudget={setBudget} />
            <DeadLine deadline={deadline} setDead={setDead} />
            <EmailField email={email} setEmail={setEmail} />
            <AccessField Access={Access} setAccess={setAccess} />
            <EventField Event={Event} setEvent={setEvent} />
            <DescriptionField Des={Des} setDes={setDes} />
            <EventReachField reach={reach} setReach={setReach} />
            
            <DocumentUpload documents={documents} setDocuments={setDocuments} />
            <ImageUpload image={image} setImage={setImage} />
            
            {showSuccess && (
              <div className="bg-[#4EBE81] text-white p-3 rounded-xl mt-4 text-center font-bold shadow-lg animate-in slide-in-from-bottom-2 fade-in duration-300 w-full">
                Sponsorship Proposal Created Successfully!
              </div>
            )}
            
            <div className='flex flex-col md:flex-row md:justify-end gap-4 mt-8'>
              <button 
                type="button" 
                onClick={onCancel} 
                disabled={isSubmitting}
                className={`font-medium py-2 px-10 rounded-full transition-colors ${isDarkMode ? "bg-[#5be23d] text-white" : "bg-[#003d52] text-white"} ${isSubmitting ? "opacity-50 cursor-not-allowed" : ""}`}
              >
                Cancel
              </button>
              
              {/* THE MAGIC POST BUTTON */}
              <button 
                type="submit" 
                disabled={isSubmitting}
                className={`font-medium py-2 px-10 rounded-full transition-colors ${
                  isSubmitting 
                    ? "bg-gray-400 text-white cursor-not-allowed" // Turns gray when clicked!
                    : isDarkMode ? "bg-[#5be23d] text-white" : "bg-[#003d52] text-white"
                }`}
              >
                {isSubmitting ? "Posting..." : "Post"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
    )
}
export default CreateSponEvent;