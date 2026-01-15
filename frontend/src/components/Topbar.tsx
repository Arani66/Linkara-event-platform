import React, {useState} from 'react';
import { Search, HelpCircle, Bell, Settings, CircleUser, Plus, Sun, Moon} from 'lucide-react';

// Icon Buttons
interface IconButtonProps {
  icon: React.ElementType; // to expect react component that can be rendered into a JSX tag, here <icon>
  onClick?: () => void; // for now it doesn't return anything
}

const IconButton: React.FC<IconButtonProps> = ({ icon: Icon, onClick }) => {
  return (
    <button
      onClick={onClick}
      className="p-2 text-[#04445F] hover:bg-[#E2E8F0] hover:text-[#4CAF50] rounded-full transition-all duration-200" // inline tailwind css 
      >
      <Icon size={24} />
    </button>
  );
};

// Create button and Search bar
interface TopBarProps {
  showCreateButton?: boolean; // only some have create button
}

const TopBar: React.FC<TopBarProps> = ({ showCreateButton }) => {
    const [isDarkMode, setIsDarkMode] = useState(false); // default light mode
    const toggleTheme = () => {
    setIsDarkMode(!isDarkMode); // returns true coz isDarkMode is false in light mode
    // code to turn it black
  };
    return (
    <div className="flex justify-between items-center w-full bg-white p-4"> {/*removed border*/}
      
      <div className="flex items-center gap-4"> {/* to group seach bar and create button */}

      {/* Search Bar */}
      <div className="flex items-center bg-white rounded-full px-4 py-2 w-96 shadow-sm border border-slate-200">
        <Search className="text-[#04445F] w-5 h-5" />
        <input 
          type="text" 
          placeholder="Search" 
          className="bg-transparent border-none ml-3 w-full text-slate-700 placeholder-slate-400"
        />
      </div>
        
        {/* Create Button */}
      {showCreateButton && (
          <button className="flex items-center gap-2 bg-[#04445F] text-white px-4 py-2 rounded-full hover:bg-[#03364d] transition-colors shadow-sm">
            <Plus size={20} />
            <span className="font-medium">Create</span>
          </button>
        )}

        </div>

      {/* Icons */}
      <div className="flex items-center gap-2">

        <IconButton 
          icon={isDarkMode ? Sun : Moon} 
          onClick={toggleTheme} 
        />
        <IconButton icon={HelpCircle} />
        <IconButton icon={Bell} />
        <IconButton icon={Settings} />
        <IconButton icon={CircleUser} />
        
      </div>

    </div>
  );
};

export default TopBar;