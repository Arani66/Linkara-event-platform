import { useTheme } from "../../App";

type CommunityAdminFilterProps = {
  sponsors: string[];
  categories: string[];
  company: string;
  category: string;
  onCompanyChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
  onReset: () => void;
  isDarkMode?: boolean;
};

function ScrollableSelect({
  value,
  onChange,
  options,
  placeholder,
  isDarkMode,
}: {
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder: string;
  isDarkMode: boolean;
}) {
  return (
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
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt} value={opt}>{opt}</option>
        ))}
      </select>
      <div className={`pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 ${
        isDarkMode ? "text-gray-400" : "text-[#04445f]"
      }`}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>
    </div>
  );
}

// Shown when no data is available (e.g. Home page)
function DisabledSelect({
  label,
  isDarkMode,
}: {
  label: string;
  isDarkMode: boolean;
}) {
  return (
    <div className={`
      w-full rounded-lg border px-3 py-2 text-sm
      flex items-center justify-between
      ${isDarkMode
        ? "bg-[#1e293b]/50 border-gray-700 text-gray-600"
        : "bg-slate-50 border-gray-200 text-gray-400"
      }
    `}>
      <span className="italic">{label}</span>
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="opacity-30">
        <path d="M2 4L6 8L10 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    </div>
  );
}

export default function CommunityAdminFilter({
  sponsors,
  categories,
  company,
  category,
  onCompanyChange,
  onCategoryChange,
  isDarkMode: isDarkModeProp,
}: CommunityAdminFilterProps) {
  const { isDarkMode: themeMode } = useTheme();
  const isDarkMode = isDarkModeProp ?? themeMode;

  const hasSponsors   = sponsors.length > 0;
  const hasCategories = categories.length > 0;

  return (
    <div className="w-full max-w-xs lg:max-w-[270px] flex flex-col gap-4">

      <label className={`font-semibold text-base ${isDarkMode ? "text-white" : "text-[#04445f]"}`}>
        Filter by
      </label>

      {/* Company Name */}
      <div className="flex flex-col gap-1">
        <span className={`text-[10px] font-bold uppercase tracking-wide ${
          isDarkMode ? "text-gray-400" : "text-gray-500"
        }`}>
          Company Name
        </span>
        {hasSponsors ? (
          <ScrollableSelect
            value={company}
            onChange={onCompanyChange}
            options={sponsors}
            placeholder="All Companies"
            isDarkMode={isDarkMode}
          />
        ) : (
          <DisabledSelect label="No data available" isDarkMode={isDarkMode} />
        )}
      </div>

      {/* Category */}
      <div className="flex flex-col gap-1">
        <span className={`text-[10px] font-bold uppercase tracking-wide ${
          isDarkMode ? "text-gray-400" : "text-gray-500"
        }`}>
          Category
        </span>
        {hasCategories ? (
          <ScrollableSelect
            value={category}
            onChange={onCategoryChange}
            options={categories}
            placeholder="All Categories"
            isDarkMode={isDarkMode}
          />
        ) : (
          <DisabledSelect label="No data available" isDarkMode={isDarkMode} />
        )}
      </div>

    </div>
  );
}