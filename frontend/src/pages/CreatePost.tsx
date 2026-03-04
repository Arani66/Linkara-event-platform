import React, { useState } from 'react';
import { LinkIcon} from 'lucide-react';
import { TagIcon} from 'lucide-react';
import {Image} from 'lucide-react';
import { Book } from 'lucide-react';
import { useTheme } from "../App";
import { createPortal } from 'react-dom'; 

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
function LinkField({link,setLink}:LinkFieldProps){
  return(
      <div className='gap-2 flex flex-col'>
            <p className='font-bold'>LINK</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <LinkIcon color='white' size={18} className=''/>
            </div>
               <input type='url' name="link" className="BoxField" value={link} onChange={(e)=>(setLink(e.target.value))}/>
            </div>
        </div>

  )
} 
function CaptionField({caption,setCaption}:CaptionFieldProps){
  return(

    <div className='gap-2 flex flex-col'>
    <p className='font-bold'>CAPTION</p>
    <textarea value={caption}  name="caption" onChange={(e)=>(setCaption(e.target.value))}/>
    </div>
  )
}
function LabelField({label,setLabel}:LabelFieldProps){
  const { isDarkMode } = useTheme();
   return(
    <div className='gap-2 flex flex-col'>
            <p className='font-bold'>LABEL</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <TagIcon color='white' size={18} className=''/>
            </div>
               <input type='Text' name="label" className="BoxField" value={label} onChange={(e)=>(setLabel(e.target.value))}/>
            </div>
        </div>
    
   )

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
    <div className="flex flex-col gap-6 ">
      <p className='font-bold'>IMAGE</p>
      <div className='flex flex-col gap-6 '>
      {image.map((img, index) => (
        <label
          key={index}
          className={`flex h-20 w-20 md:h-32 md:w-32 cursor-pointer flex-col items-center justify-center rounded-xl text-center hover:bg-gray-300 ${isDarkMode ? "bg-white" : "bg-gray-200"}`}>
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
type CreatePostProps={
  isOpen:boolean;
  onSubmit:(data:{
    caption:string;
    label:string;
    link:string;
    image:(File|null)[];
    documents:(File|null)[];
  })=>void;
  onCancel:()=>void;
  initialData?: {        
    id?: number;
    caption?: string;
    label?: string;
    link?: string;
  };
}

 // Import Portal
// ... (Keep your other imports)

function CreatePost({ isOpen, onSubmit,onCancel,initialData }: CreatePostProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isDarkMode } = useTheme();
  const [caption, setCaption] = useState<string>(initialData?.caption ||'');
  const [label, setLabel] = useState<string>  (initialData?.label ||'');
  const [link, setLink] = useState<string>(initialData?.link ||'');
  const [image, setImage] = useState<(File | null)[]>([null]);
  const [documents, setDocuments] = useState<(File | null)[]>([null, null]);
  

  // If the modal isn't open, don't render anything
  if (!isOpen) return null;

  const submitHandler = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!caption.trim()) {
    alert("Please enter a caption for the post");
    return;
  }
  if (!label.trim()) {
    alert("Please enter a label for the post");
    return;
  }
  if (!link.trim()) {
    alert("Please enter a link for the post");
    return;
  }
  if (!image[0]) {
    alert("Please upload an image for the post");
    return;
  }
  setIsSubmitting(true);
  const formData = new FormData();

  // These must match backend exactly
  formData.append("caption", caption);
  formData.append("label", label);
  formData.append("link", link);
  formData.append("community_id", "1");

  // Append images
  image.forEach((img) => {
    if (img) {
      formData.append("image", img);
    }
  });

  // Append documents
  documents.forEach((doc) => {
    if (doc) {
      formData.append("documents", doc);
    }
  });

  try {
  const url = initialData?.id
    ? `http://localhost:5001/api/posts1/${initialData.id}`
    : "http://localhost:5001/api/posts1";

  const method = initialData?.id ? "PUT" : "POST";

  const response = await fetch(url, { method, body: formData });

  if (!response.ok) throw new Error("Failed to save post");

  const data = await response.json();
  console.log("Post saved:", data);

  onSubmit({ caption, label, link, image, documents });
} catch (error) {
  console.error("Error saving post:", error);
} finally {
  setIsSubmitting(false);
}
  }
  // createPortal ensures the modal renders at the top level of the HTML body
  return createPortal(
    <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div 
       className={`relative 
  w-[95%] md:w-[80%] lg:w-[70%] 
  max-w-5xl 
  max-h-[90vh] md:max-h-[85vh]
  overflow-y-auto 
  rounded-xl shadow-2xl 
  p-4 md:p-8
  animate-in fade-in zoom-in duration-200 
  ${isDarkMode ? "bg-[#1f2937] text-gray-100" : "bg-white text-gray-900"}`}
      >
        
        {/* Close Button */}
        <button 
          onClick={onCancel}
          className="absolute top-4 right-4 text-gray-400 hover:text-red-500 transition-colors"
        >
          <span className="text-xl">✕</span>
        </button>

        <h2 className="text-2xl font-bold mb-6">
          {initialData?.id ? "Edit Post" : "Create Post"}
        </h2>

        <form onSubmit={submitHandler}>
          <div className='flex flex-col gap-8'>
            <CaptionField caption={caption} setCaption={setCaption}/>
            <LabelField label={label} setLabel={setLabel}/>
            <LinkField link={link} setLink={setLink}/>
            
            <div className="flex flex-col md:flex-row gap-8 mt-4">
              <ImageUpload image={image} setImage={setImage}/>
              <DocumentUpload documents={documents} setDocuments={setDocuments}/>
            </div>

            <div className="flex flex-col md:flex-row md:justify-end gap-4 mt-8">
              <button 
                type="button" 
                onClick={onCancel} 
                className={`font-medium py-2 px-10 rounded-full transition-all shadow-lg hover:scale-105 active:scale-95 ${isDarkMode ? "bg-[#5be23d] text-black" : "bg-[#003d52] text-white"}`}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={isSubmitting}
                className={`font-medium py-2 px-10 rounded-full transition-all shadow-lg hover:scale-105 active:scale-95 ${isDarkMode ? "bg-[#5be23d] text-black" : "bg-[#003d52] text-white"}`}
              >
                {isSubmitting ? "Posting..." : "Post"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body // Target
  );
}
export default CreatePost;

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
