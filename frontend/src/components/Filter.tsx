import { useState } from 'react';

// Unified Props to keep things clean
type FilterProps = {
  value: string;
  onChange: React.Dispatch<React.SetStateAction<string>>;
};

function EducationalInstitute({ value, onChange }: FilterProps) {
  return (
    /* Removed the <form> tag to prevent layout shifting */
    <select 
      className="select  select-sm w-full max-w-xs border-[#04445f] hover:border-[#04445f] hover:border-2 hover:shadow-[0_4px_6px_rgba(0,0,0,0.08)] text-[#2D5A4C]" 
      value={value} 
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" disabled>School/University</option>
      <option value="IIT">IIT</option>
      <option value="SLIIT">SLIIT</option>
      <option value="FR">University of Peradeniya</option>
      <option value="DE">University of Moratuwa</option>
    </select>
  );
}

function ClubAndSociety({ value, onChange }: FilterProps){
  return (
    <select 
      className="select select-sm w-full max-w-xs border-[#04445f] hover:border-[#04445f] hover:border-2 hover:shadow-[0_4px_6px_rgba(0,0,0,0.08)] text-[#2D5A4C]" 
      value={value} 
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" disabled>Club and Society</option>
      <option value="IEEE">IEEE</option>
      <option value="IET">IET</option>
      <option value="Rotaract">Rotaract</option>
      <option value="Student Union">Student Union</option>
    </select>
  );
}

function Category({ value, onChange }: FilterProps){
  return (
    <select 
      className="select select-sm w-full max-w-xs border-[#04445f] hover:border-[#04445f] hover:border-2 hover:shadow-[0_4px_6px_rgba(0,0,0,0.08)] text-[#2D5A4C]" 
      value={value} 
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" disabled>Category</option>
      <option value="Music">Music</option>
      <option value="Dance">Dance</option>
      <option value="Sports">Sports</option>
      <option value="Tech">Tech</option>
    </select>
  );
}

export default function Filter() {
  const [filter1, setFilter1] = useState<string>('');
  const [filter2, setFilter2] = useState<string>('');
  const [filter3, setFilter3] = useState<string>('');

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4 sm:p-6 md:p-10 bg-white">
      <label className="text-[#04445f] font-semibold text-lg">Select an option</label>
      
      {/* Container to ensure they stay centered and aligned */}
      <div className="flex flex-col gap-4 w-full items-center">
        <EducationalInstitute value={filter1} onChange={setFilter1} />
        <ClubAndSociety value={filter2} onChange={setFilter2} />
        <Category value={filter3} onChange={setFilter3} />  
      </div>
    </div>
  );
}