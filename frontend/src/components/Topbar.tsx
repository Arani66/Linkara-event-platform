import React, {useContext} from 'react';
import { Search, HelpCircle, Bell, Settings, CircleUser, Plus, Sun, Moon} from 'lucide-react';
import { ThemeContext } from '../App';

// Icon Buttons
interface IconButtonProps {
  icon: React.ElementType; // to expect react component that can be rendered into a JSX tag, here <icon>
  onClick?: () => void; // for now it doesn't return anything
  isDarkMode?: boolean;
}

const IconButton: React.FC<IconButtonProps> = ({ icon: Icon, onClick, isDarkMode = false }) => {
  return (
    <button
      onClick={onClick}
      className={`p-2 rounded-full transition-all duration-200 ${
        isDarkMode 
          ? 'text-slate-300 hover:bg-slate-700 hover:text-emerald-400' 
          : 'text-[#04445F] hover:bg-[#E2E8F0] hover:text-[#4CAF50]'
      }`}
      >
      <Icon size={24} />
    </button>
  );
};

// Create button and Search bar
interface TopBarProps {
  showCreateButton?: boolean; // only some have create button
  onSearch?: (query: string) => void;
  onHelp?: () => void;
  onNotifications?: () => void;
  onSettings?: () => void;
  onCreate?: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ 
  showCreateButton, 
  onSearch, 
  onHelp, 
  onNotifications, 
  onSettings,
  onCreate 
}) => {
    const themeContext = useContext(ThemeContext)
    const isDarkMode = themeContext?.isDarkMode ?? false
    const toggleTheme = themeContext?.toggleTheme ?? (() => {})
    return (
    <div className={`flex justify-between items-center w-full p-4 ${isDarkMode ? 'bg-slate-900' : 'bg-white'}`}>
      
      <div className="flex items-center gap-4"> {/* to group seach bar and create button */}

      {/* Search Bar */}
      <div className={`flex items-center rounded-full px-4 py-2 w-96 shadow-sm ${isDarkMode ? 'bg-slate-800' : 'bg-white border border-slate-200'}`}>
        <Search className={`w-5 h-5 ${isDarkMode ? 'text-slate-400' : 'text-[#04445F]'}`} />
        <input 
          type="text" 
          placeholder="Search" 
          className={`bg-transparent border-none ml-3 w-full outline-none ${isDarkMode ? 'text-slate-200 placeholder-slate-500' : 'text-slate-700 placeholder-slate-400'}`}
          onChange={(e) => onSearch?.(e.target.value)}
          style={{ backgroundColor: 'transparent', color: isDarkMode ? '#e2e8f0' : '#334155' }}
        />
      </div>
        
        {/* Create Button */}
      {showCreateButton && (
          <button 
            onClick={onCreate}
            className={`flex items-center gap-2 text-white px-4 py-2 rounded-full transition-colors shadow-sm ${isDarkMode ? 'bg-slate-700 hover:bg-slate-600' : 'bg-[#04445F] hover:bg-[#03364d]'}`}>
            <Plus size={20} />
            <span className="font-medium">Create</span>
          </button>
        )}

        </div>

      {/* Icons */}
      <div className="flex items-center gap-2 mr-6">

        <IconButton 
          icon={isDarkMode ? Sun : Moon} 
          onClick={toggleTheme}
          isDarkMode={isDarkMode}
        />
        <IconButton icon={HelpCircle} onClick={onHelp} isDarkMode={isDarkMode} />
        <IconButton icon={Bell} onClick={onNotifications} isDarkMode={isDarkMode} />
        <IconButton icon={Settings} onClick={onSettings} isDarkMode={isDarkMode} />
        <IconButton icon={CircleUser} isDarkMode={isDarkMode} />
        
      </div>

    </div>
  );
};

export default TopBar;