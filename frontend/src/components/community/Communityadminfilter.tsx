import { useState } from "react";
import { useTheme } from "../../App";

type FilterProps = {
  value: string;
  onChange: React.Dispatch<React.SetStateAction<string>>;
};

const selectClass = (isDarkMode: boolean) => `
  select select-sm
  w-full
  hover:border-2
  hover:shadow-[0_4px_6px_rgba(0,0,0,0.08)]
  p-1
  ${isDarkMode
    ? "text-white bg-[#1e293b] border-white"
    : "text-[#2D5A4C] bg-slate-50 border-[#04445f]"}
`;

function CompanyName({ value, onChange }: FilterProps) {
  const { isDarkMode } = useTheme();
  return (
    <select
      className={selectClass(isDarkMode)}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" disabled>Company Name</option>
      <option value="Dialog">Dialog Axiata</option>
      <option value="Mobitel">Mobitel</option>
      <option value="John Keells">John Keells Holdings</option>
      <option value="MAS Holdings">MAS Holdings</option>
      <option value="Hemas">Hemas Holdings</option>
      <option value="Cargills">Cargills Ceylon</option>
      <option value="Aitken Spence">Aitken Spence</option>
      <option value="Commercial Bank">Commercial Bank</option>
    </select>
  );
}

function Category({ value, onChange }: FilterProps) {
  const { isDarkMode } = useTheme();
  return (
    <select
      className={selectClass(isDarkMode)}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" disabled>Category</option>
      <option value="Music">Music</option>
      <option value="Dance">Dance</option>
      <option value="Sports">Sports</option>
      <option value="Tech">Tech</option>
      <option value="Arts">Arts</option>
      <option value="Education">Education</option>
      <option value="Health">Health</option>
      <option value="Environment">Environment</option>
    </select>
  );
}

// ── Props to expose filter values to the parent page (optional) ──────────────
type CommunityAdminFilterProps = {
  onCompanyChange?: (value: string) => void;
  onCategoryChange?: (value: string) => void;
  onReset?: () => void;
};

export default function CommunityAdminFilter({
  onCompanyChange,
  onCategoryChange,
  onReset,
}: CommunityAdminFilterProps = {}) {
  const { isDarkMode } = useTheme();

  const [company, setCompany] = useState("");
  const [category, setCategory] = useState("");

  const handleCompanyChange: React.Dispatch<React.SetStateAction<string>> = (val) => {
    const resolved = typeof val === "function" ? val(company) : val;
    setCompany(resolved);
    onCompanyChange?.(resolved);
  };

  const handleCategoryChange: React.Dispatch<React.SetStateAction<string>> = (val) => {
    const resolved = typeof val === "function" ? val(category) : val;
    setCategory(resolved);
    onCategoryChange?.(resolved);
  };

  const handleReset = () => {
    setCompany("");
    setCategory("");
    onCompanyChange?.("");
    onCategoryChange?.("");
    onReset?.();
  };

  const hasActiveFilters = company !== "" || category !== "";

  return (
    <div className="w-full max-w-xs lg:max-w-[270px] flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <label className={`font-semibold text-base ${isDarkMode ? "text-white" : "text-[#04445f]"}`}>
          Filter by
        </label>
        {hasActiveFilters && (
          <button
            onClick={handleReset}
            className={`text-xs font-bold underline underline-offset-2 transition-colors ${
              isDarkMode ? "text-slate-400 hover:text-white" : "text-slate-400 hover:text-[#04445f]"
            }`}
          >
            Reset
          </button>
        )}
      </div>

      <CompanyName value={company} onChange={handleCompanyChange} />
      <Category value={category} onChange={handleCategoryChange} />
    </div>
  );
}