import React, { useState } from 'react';
import { LinkIcon} from 'lucide-react';
import { TagIcon} from 'lucide-react';
import {Image} from 'lucide-react';
import { Book } from 'lucide-react';
import { X } from 'lucide-react';
import { Send } from 'lucide-react';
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
type HeadingFieldProps = {
  heading: string;
  setHeading: React.Dispatch<React.SetStateAction<string>>;
}

function HeadingField({ heading, setHeading }: HeadingFieldProps) {
  return (
    <div className='gap-2 flex flex-col'>
      <p className='font-bold'>HEADING</p>
      <input 
        type='text' 
        name="heading" 
        className="BoxField" 
        value={heading} 
        onChange={(e) => setHeading(e.target.value)} 
      />
    </div>
  );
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
    <div className="flex flex-col gap-4 ">
      <p className='field-label'>PDFs</p>
      <div className="flex flex-row gap-4 ">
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
            <Book color={isDarkMode ? "#5be23d" : "#14b8a6"} size={22}/>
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
            <p className='field-label'>LINK</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <LinkIcon color='white' size={16} className=''/>
            </div>
               <input type='url' name="link" className="BoxField" value={link} onChange={(e)=>(setLink(e.target.value))} placeholder='https://example.com'/>
            </div>
        </div>

  )
} 
function CaptionField({caption,setCaption}:CaptionFieldProps){
  return(

    <div className='gap-2 flex flex-col'>
    <p className='field-label'>CAPTION</p>
    <textarea value={caption} name="caption" className='cp-textarea' placeholder='Write a caption...' onChange={(e)=>(setCaption(e.target.value))}/>
    </div>
  )
}
function LabelField({label,setLabel}:LabelFieldProps){
  const { isDarkMode } = useTheme();
   return(
    <div className='gap-2 flex flex-col'>
            <p className='field-label'>LABEL</p>
            <div className='flex items-center'>
            <div className='iconholder'>
            <TagIcon color='white' size={16} className=''/>
            </div>
               <input type='Text' name="label" className="BoxField" value={label} onChange={(e)=>(setLabel(e.target.value))} placeholder='Add a label...'/>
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
    <div className="flex flex-col gap-4 ">
      <p className='field-label'>IMAGE</p>
      <div className='flex flex-col gap-4'>
      {image.map((img, index) => (
        <label
          key={index}
          className={`flex h-20 w-20 md:h-28 md:w-28 cursor-pointer flex-col items-center justify-center rounded-xl text-center transition-all hover:scale-105 hover:shadow-md ${isDarkMode ? "bg-[#1e2d3d] border border-[#5be23d]/30" : "bg-gray-100 border border-gray-200"}`}>
          {img ? (
            <img
              src={URL.createObjectURL(img)}
              alt="preview"
              className="h-full w-full object-cover rounded-xl"
            />
          ) : (
            <Image color={isDarkMode ? "#5be23d" : "#14b8a6"} size={22}/>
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
type CreatePostProps={
  isOpen:boolean;
  communityId: number | string;
  onSubmit:(data:{
    heading:string;
    caption:string;
    label:string;
    link:string;
    
  })=>void;
  onCancel:()=>void;
  initialData?: {        
    id?: number;
    caption?: string;
    label?: string;
    link?: string;
    heading?: string;
    
  };
}

function CreatePost({ isOpen, onSubmit,onCancel,initialData, communityId }: CreatePostProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isDarkMode } = useTheme();
  const [caption, setCaption] = useState<string>(initialData?.caption ||'');
  const [label, setLabel] = useState<string>  (initialData?.label ||'');
  const [link, setLink] = useState<string>(initialData?.link ||'');
  const [image, setImage] = useState<(File | null)[]>([null]);
  const [documents, setDocuments] = useState<(File | null)[]>([null, null]);
  const [heading, setHeading] = useState<string>(initialData?.heading || '');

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

  formData.append("caption", caption);
  formData.append("label", label);
  formData.append("link", link);
  formData.append("community_id", communityId.toString());
  formData.append("heading", heading);

  image.forEach((img) => {
    if (img) {
      formData.append("image", img);
    }
  });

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

  onSubmit({ caption, label, link,heading });
} catch (error) {
  console.error("Error saving post:", error);
} finally {
  setIsSubmitting(false);
}
  }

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
        .cp-dark .BoxField {
          background: #1e2d3d;
          color: #f3f4f6;
          border-color: #334155;
        }
        .cp-dark .BoxField:focus {
          border-color: #5be23d;
          box-shadow: 0 0 0 3px rgba(91,226,61,0.1);
        }
        .cp-dark .cp-textarea {
          background: #1e2d3d;
          color: #f3f4f6;
          border-color: #334155;
        }
        .cp-dark .cp-textarea:focus {
          border-color: #5be23d;
          box-shadow: 0 0 0 3px rgba(91,226,61,0.1);
        }
        .cp-dark .iconholder {
          background-color: #14b8a6;
        }
        .cp-dark .field-label {
          color: #9ca3af;
        }
        .cp-close-btn {
          display: flex; align-items: center; justify-content: center;
          width: 32px; height: 32px; border-radius: 50%;
          border: none; background: transparent; cursor: pointer;
          color: #9ca3af;
          transition: background 0.2s, color 0.2s, transform 0.2s;
        }
        .cp-close-btn:hover {
          background: #fee2e2; color: #ef4444; transform: rotate(90deg);
        }
        .hidden { display: none; }
      `}</style>

      <div
        className={`relative w-[95%] md:w-[80%] lg:w-[65%] max-w-2xl max-h-[90vh] md:max-h-[85vh] overflow-y-auto rounded-2xl shadow-2xl p-5 md:p-8 ${isDarkMode ? "cp-dark bg-[#1f2937] text-gray-100" : "bg-white text-gray-900"}`}
      >
        {/* Close Button */}
        <button
          onClick={onCancel}
          className="cp-close-btn absolute top-4 right-4"
        >
          <X size={18} />
        </button>

        <h2 className="text-xl font-bold mb-1">
          {initialData?.id ? "Edit Post" : "Create Post"}
        </h2>
        {/* subtle underline accent */}
        <div className={`h-[3px] w-12 rounded-full mb-6 ${isDarkMode ? "bg-[#5be23d]" : "bg-[#14b8a6]"}`} />

        <form onSubmit={submitHandler}>
          <div className='flex flex-col gap-6'>
            <HeadingField heading={heading} setHeading={setHeading} />
            <CaptionField caption={caption} setCaption={setCaption}/>
            <LabelField label={label} setLabel={setLabel}/>
            <LinkField link={link} setLink={setLink}/>
            
            <div className="flex flex-col md:flex-row gap-8 mt-2">
              <ImageUpload image={image} setImage={setImage}/>
              <DocumentUpload documents={documents} setDocuments={setDocuments}/>
            </div>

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
                <Send size={14}/>
                {isSubmitting ? "Posting..." : (initialData?.id ? "Save" : "Post")}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
export default CreatePost;
