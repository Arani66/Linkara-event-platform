import React, { useState } from 'react';
import { Calendar } from 'lucide-react';
import {Clock} from 'lucide-react';
import {Locate} from 'lucide-react';
import { ChevronDown } from "lucide-react";
import {DollarSign} from "lucide-react";
import { MailCheck } from 'lucide-react';
import { red } from '@mui/material/colors';
import { use } from 'framer-motion/client';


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
          className="flex h-32 w-32 cursor-pointer flex-col items-center justify-center rounded-xl bg-gray-200 hover:bg-gray-300 text-center"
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
            <span className="text-2xl font-semibold text-teal-500">+</span>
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
      <p className='font-bold'>Proposal and Guidelines</p>
      <div className="flex flex-row gap-6 ">
      {documents.map((doc, index) => (
        <label
          key={index}
          className="flex h-32 w-32 cursor-pointer flex-col items-center justify-center rounded-xl bg-gray-200 hover:bg-gray-300 text-center"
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
            <span className="text-2xl font-semibold text-teal-500">
              +
            </span>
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
function CreatePost() {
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
    const submitHandler=()=>{
        console.log("Form Submitted");
        
      }
    return(
        <form onSubmit={submitHandler}>
        <div className='flex flex-col gap-10 p-6 h-screen overflow-y-auto'>
            
            <NameField name={name} setName={setName}></NameField>
            <DateField date={date} setDate={setDate}></DateField>
            <TimeField Time={Time} setTime={setTime}></TimeField>
            <LocationField Location={Location} setLocation={setLocation}></LocationField>
            <BudgetField budget={budget} setBudget={setBudget}></BudgetField>
            <DeadLine deadline={deadline} setDead={setDead}></DeadLine>
            <EmailField email={email} setEmail={setEmail} />
            <AccessField Access={Access} setAccess={setAccess}></AccessField>
            <EventField Event={Event} setEvent={setEvent}></EventField>
            <DescriptionField Des={Des} setDes={setDes}></DescriptionField>
            <DocumentUpload documents={documents} setDocuments={setDocuments} />
            
          
            <ImageUpload image={image} setImage={setImage} />
            <div className='flex flex-col  items-end '>
            <button type="submit" className='submit-btn'>Post</button>
            </div>
            
            


        </div>
        </form>
    )
}
export default CreatePost;