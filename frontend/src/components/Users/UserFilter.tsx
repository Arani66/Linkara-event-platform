import { useState } from "react";
import { useTheme } from "../../App";

type SelectProps = {
  value: string;
  onChange: (val: string) => void;
  isDarkMode: boolean;
};

function EducationalInstitute({ value, onChange, isDarkMode }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className={`text-[10px] font-bold uppercase tracking-wide ${
        isDarkMode ? "text-gray-400" : "text-gray-500"
      }`}>
        School / University
      </span>
      <div className="relative w-full">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`
            w-full rounded-lg border px-3 py-2 text-sm font-medium
            appearance-none cursor-pointer outline-none
            transition-all duration-150
            hover:border-2 hover:shadow-sm
            ${isDarkMode
              ? "bg-[#1e293b] border-gray-600 text-white hover:border-white"
              : "bg-slate-50 border-[#04445f] text-[#04445f] hover:border-[#04445f]"
            }
          `}
        >
          <option value="">All Institutes</option>
          <option value="IIT">IIT</option>
          <option value="SLIIT">SLIIT</option>
          <option value="UOP">University of Peradeniya</option>
          <option value="UOM">University of Moratuwa</option>
        </select>
        <div className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${
          isDarkMode ? "text-gray-400" : "text-[#04445f]"
        }`}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
  );
}

function ClubAndSociety({ value, onChange, isDarkMode }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className={`text-[10px] font-bold uppercase tracking-wide ${
        isDarkMode ? "text-gray-400" : "text-gray-500"
      }`}>
        Club & Society
      </span>
      <div className="relative w-full">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`
            w-full rounded-lg border px-3 py-2 text-sm font-medium
            appearance-none cursor-pointer outline-none
            transition-all duration-150
            hover:border-2 hover:shadow-sm
            ${isDarkMode
              ? "bg-[#1e293b] border-gray-600 text-white hover:border-white"
              : "bg-slate-50 border-[#04445f] text-[#04445f] hover:border-[#04445f]"
            }
          `}
        >
          <option value="">All Clubs</option>
          <option value="IEEE">IEEE</option>
          <option value="IET">IET</option>
          <option value="Rotaract">Rotaract</option>
          <option value="Student Union">Student Union</option>
        </select>
        <div className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${
          isDarkMode ? "text-gray-400" : "text-[#04445f]"
        }`}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
  );
}

function Category({ value, onChange, isDarkMode }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      <span className={`text-[10px] font-bold uppercase tracking-wide ${
        isDarkMode ? "text-gray-400" : "text-gray-500"
      }`}>
        Category
      </span>
      <div className="relative w-full">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className={`
            w-full rounded-lg border px-3 py-2 text-sm font-medium
            appearance-none cursor-pointer outline-none
            transition-all duration-150
            hover:border-2 hover:shadow-sm
            ${isDarkMode
              ? "bg-[#1e293b] border-gray-600 text-white hover:border-white"
              : "bg-slate-50 border-[#04445f] text-[#04445f] hover:border-[#04445f]"
            }
          `}
        >
          <option value="">All Categories</option>
          <option value="Music">Music</option>
          <option value="Dance">Dance</option>
          <option value="Sports">Sports</option>
          <option value="Tech">Tech</option>
        </select>
        <div className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${
          isDarkMode ? "text-gray-400" : "text-[#04445f]"
        }`}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
      </div>
    </div>
  );
}

export default function UserFilter() {
  const { isDarkMode } = useTheme();
  const [filter1, setFilter1] = useState("");
  const [filter2, setFilter2] = useState("");
  const [filter3, setFilter3] = useState("");

  return (
    <div className="w-full max-w-xs lg:max-w-[270px] flex flex-col gap-4">
      <label className={`font-semibold text-base ${isDarkMode ? "text-white" : "text-[#04445f]"}`}>
        Filter by
      </label>

      <EducationalInstitute value={filter1} onChange={setFilter1} isDarkMode={isDarkMode} />
      <ClubAndSociety value={filter2} onChange={setFilter2} isDarkMode={isDarkMode} />
      <Category value={filter3} onChange={setFilter3} isDarkMode={isDarkMode} />
    </div>
  );
}
