import { useTheme } from "../../App";

type FilterProps = {
  value: string;
  onChange: (value: string) => void;
};

function EducationalInstitute({ value, onChange }: FilterProps) {
  const { isDarkMode } = useTheme();
  return (
    <select
      className={`
        select select-sm 
        w-full
        hover:border-2
        hover:shadow-[0_4px_6px_rgba(0,0,0,0.08)]
        p-1
        ${isDarkMode ? "text-white  bg-[#1e293b] border-white " : "text-[#2D5A4C]  bg-slate-50 border-[#04445f]"}
        

      `}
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

function ClubAndSociety({ value, onChange }: FilterProps) {
   const { isDarkMode } = useTheme();
  return (
    <select
      className={`
        select select-sm 
        w-full
        hover:border-2
        hover:shadow-[0_4px_6px_rgba(0,0,0,0.08)]
        p-1
        ${isDarkMode ? "text-white  bg-[#1e293b] border-white " : "text-[#2D5A4C]  bg-slate-50 border-[#04445f]"}
        

      `}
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

function Category({ value, onChange }: FilterProps) {
  const { isDarkMode } = useTheme();
  return (
    <select
      className={`
        select select-sm 
        w-full
        hover:border-2
        hover:shadow-[0_4px_6px_rgba(0,0,0,0.08)]
        p-1
        ${isDarkMode ? "text-white  bg-[#1e293b] border-white " : "text-[#2D5A4C]  bg-slate-50 border-[#04445f]"}
        

      `}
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

type MainAdminFilterProps = {
  filterInstitute: string;
  filterClub: string;
  filterCategory: string;
  onInstituteChange: (value: string) => void;
  onClubChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
};

export default function Filter({
  filterInstitute,
  filterClub,
  filterCategory,
  onInstituteChange,
  onClubChange,
  onCategoryChange,
}: MainAdminFilterProps) {
  const { isDarkMode } = useTheme();

  return (
      
      <div className="w-full max-w-xs lg:max-w-[270px] flex flex-col gap-4">
        <label className={`font-semibold text-base ${isDarkMode ? "text-white " : "text-[#04445f]"}`}>
          Select an option
        </label>

        <EducationalInstitute value={filterInstitute} onChange={onInstituteChange} />
        <ClubAndSociety value={filterClub} onChange={onClubChange} />
        <Category value={filterCategory} onChange={onCategoryChange} />
      </div>
      
    
  );
}
