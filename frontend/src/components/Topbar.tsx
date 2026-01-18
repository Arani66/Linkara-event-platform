import React, { useState } from "react";
import { Search, HelpCircle, Bell, Settings, CircleUser, Plus, Sun, Moon } from "lucide-react";

interface IconButtonProps {
  icon: React.ElementType;
  onClick?: () => void;
}

const IconButton: React.FC<IconButtonProps> = ({ icon: Icon, onClick }) => (
  <button
    onClick={onClick}
    className="p-2 text-[#04445F] hover:bg-[#E2E8F0] hover:text-[#4CAF50] rounded-full transition-all duration-200"
  >
    <Icon size={24} />
  </button>
);

interface TopBarProps {
  searchText?: string;
  setSearchText?: (text: string) => void;
  showCreateButton?: boolean;
  onCreateClick?: () => void;
}

const TopBar: React.FC<TopBarProps> = ({
  searchText = "",
  setSearchText = () => {},
  showCreateButton = true,
  onCreateClick,
}) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const toggleTheme = () => {
    setIsDarkMode(!isDarkMode);
    document.documentElement.classList.toggle("dark", !isDarkMode);
  };

  return (
    <div className="flex items-center justify-between w-full bg-white h-16 px-6 border-b border-slate-200 sticky top-0 z-20"> 
      {/* Search + Create */}
      <div className="flex items-center gap-4 flex-1 max-w-2xl"> 
        {/* Search bar*/}
        <div className="flex items-center bg-white rounded-full px-4 py-2 w-96 shadow-sm border border-slate-200">
          <Search className="text-[#04445F] w-5 h-5" />
          <input
            type="text"
            placeholder="Search"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            className="search-input ml-3 w-full text-slate-700 placeholder-slate-400 h-8 bg-transparent border-none outline-none"
          />
        </div>

        {/*Create button */}
        {showCreateButton && (
          <button
            onClick={onCreateClick}
            className="flex items-center gap-2 bg-[#04445F] text-white px-4 py-2 rounded-full hover:bg-[#03364D] transition-colors shadow-sm"
          >
            <Plus size={20} />
            <span className="font-medium">Create</span>
          </button>
        )}
      </div>

      {/* Right Icons */}
      <div className="flex items-center gap-3 ml-4">
        <IconButton icon={isDarkMode ? Sun : Moon} onClick={toggleTheme} />
        <IconButton icon={HelpCircle} />
        <IconButton icon={Bell} />
        <IconButton icon={Settings} />
        <IconButton icon={CircleUser} />
      </div>
    </div>
  );
};

export default TopBar;
