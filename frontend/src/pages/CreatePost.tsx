import React, { useState } from 'react';
import { LinkIcon} from 'lucide-react';
import { TagIcon} from 'lucide-react';
import {Image} from 'lucide-react';
import { Book } from 'lucide-react';

type CaptionFieldProps = {
  caption:string;
  setCaption:React.Dispatch<React.SetStateAction<string>>;
}

type LabelFieldProps ={
  label:string;
  setLabel:React.Dispatch<React.SetStateAction<string>>;
}
type LinkFieldProps={
  link:string;
  setLink:React.Dispatch<React.SetStateAction<string>>;
  
}
type ImageUploadProps={
  image:(File|null)[];
  setImage:React.Dispatch<React.SetStateAction<(File|null)[]>>;
}
type DocumentUploadProps = {
  documents: (File | null)[];
  setDocuments: React.Dispatch<
    React.SetStateAction<(File | null)[]>
  >;
};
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
      <p className='font-bold'>PDFs</p>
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
            <Book color=' #14b8a6' />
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
function LinkField({link,setLink}:LinkFieldProps){
  return(
      <div className='gap-2 flex flex-col'>
            <p className='font-bold'>LOCATION</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <LinkIcon color='white' size={18} className=''/>
            </div>
               <input type='url' className="BoxField" value={link} onChange={(e)=>(setLink(e.target.value))}/>
            </div>
        </div>

  )
} 
function CaptionField({caption,setCaption}:CaptionFieldProps){
  return(

    <div className='gap-2 flex flex-col'>
    <p className='font-bold'>CAPTION</p>
    <textarea value={caption} onChange={(e)=>(setCaption(e.target.value))}/>
    </div>
  )
}
function LabelField({label,setLabel}:LabelFieldProps){
   return(
    <div className='gap-2 flex flex-col'>
            <p className='font-bold'>LOCATION</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <TagIcon color='white' size={18} className=''/>
            </div>
               <input type='Text' className="BoxField" value={label} onChange={(e)=>(setLabel(e.target.value))}/>
            </div>
        </div>
    
   )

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
            <Image color=' #14b8a6' />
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
type CreatePostProps={
  isOpen:boolean;
  onClose:()=>void;
}
function CreatePost({isOpen,onClose}:CreatePostProps) {
  const[caption,setCaption]=useState<string>('');
  const[label,setLabel]=useState<string>('');
  const[link,setLink]=useState<string>('');
  const[image,setImage]=useState<(File|null)[]>([null]);
  const[documents,setDocuments]=useState<(File|null)[]>([null,null]);
  
   const submitHandler=(e:React.FormEvent)=>{
          e.preventDefault();
          console.log("Form Submitted");
          onClose(); 
          
    };

    return(
          <div className="fixed inset-0 z-40 flex items-center justify-center bg-white/100">
          <div className="relative w-[70%] max-w-5xl max-h-[85vh] overflow-y-auto bg-white rounded-xl shadow-xl p-8">
            
            {/* Close Button */}
            <button 
              onClick={onClose}
              className="absolute top-4 right-4 text-gray-500 hover:text-black"
            >
              ✕
            </button>
    
            <h2 className="text-2xl font-bold mb-6">Create Post</h2>
    
            <form onSubmit={submitHandler}>
              <div className='flex flex-col gap-8'>
                
                <CaptionField caption={caption} setCaption={setCaption}/>
                <LabelField label={label} setLabel={setLabel}/>
                <LinkField link={link} setLink={setLink}/>
                <div className='flex justify-start gap-20 mt-4'>
                <ImageUpload image={image} setImage={setImage}/>
                <DocumentUpload documents={documents} setDocuments={setDocuments}/>
                </div>
                <div className='flex justify-end gap-4 mt-4'>
                <button type="button" onClick={onClose} className="bg-[#003d52] hover:bg-[#002d3d] text-white font-medium py-2 px-10 rounded-full transition-colors">Cancel</button>
                <button type="submit" className='bg-[#003d52] hover:bg-[#002d3d] text-white font-medium py-2 px-10 rounded-full transition-colors '>Post</button>
                </div>

              </div>
            </form>
          </div>
        </div>
    )
}export default CreatePost;

/*const[showDropdown,setShowDropdown]=useState<boolean>(false);
type DropdownProps={
  showDropdown:boolean;
  setShowDropdown:React.Dispatch<React.SetStateAction<boolean>>;
}*/


/*function Dropdown({showDropdown,setShowDropdown}:DropdownProps){
  const[activeform,setActiveForm]=useState<"Event"|"Post"|null>(null);
  const handleClick = (
      e: React.MouseEvent<HTMLButtonElement>
    ) => {
      setShowDropdown(!showDropdown);
      
    };
  const handleOption=(option:string)=>{
    
    setShowDropdown(false);
    if(option==="Post"){
      setActiveForm("Post");
    }
    if(option==="Event"){
      setActiveForm("Event");
    }
  }
  
  return(
    <div>
      <button onClick={handleClick} className="submit-btn">Create</button>
      {showDropdown ?(
        <ul>
          <li onClick={()=>handleOption("Post")}>Post</li>
          <li onClick={()=>handleOption("Event")}>Event</li>
        </ul>
      ):null


      }
      
      {activeform === "Post" && <PostForm />}
      {activeform === "Event" && <EventForm />}
    </div>
  )
}*/
