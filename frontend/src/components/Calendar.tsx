import * as React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import { ThemeContext } from '../App';

interface CalendarEvent {
  id: string | number;
  date?: Date | string;
  eventDate?: string;
  title?: string;
  eventName?: string;
  description?: string;
  is_own_event?: boolean;
}

interface CalendarProps {
  events?: CalendarEvent[];
  onDateClick?: (date: Date) => void;
  onMonthChange?: (year: number, month: number) => void;
}

const Calendar: React.FC<CalendarProps> = ({ events = [], onDateClick, onMonthChange }) => {
  const themeContext = React.useContext(ThemeContext);
  const isDarkMode = themeContext?.isDarkMode ?? false;
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  // ✅ Extract "YYYY-MM-DD" string from event — handles all formats correctly
  const getEventDateString = (event: CalendarEvent): string => {
    const raw = event.eventDate ?? event.date;
    if (!raw) return "";
    if (raw instanceof Date) {
      // Convert Date object to local YYYY-MM-DD
      return `${raw.getFullYear()}-${String(raw.getMonth() + 1).padStart(2, "0")}-${String(raw.getDate()).padStart(2, "0")}`;
    }
    // Already a string — strip time part if present
    return (raw as string).split('T')[0];
  };

  // ✅ Build "YYYY-MM-DD" for a given day in the current calendar view
  const getDayString = (day: number): string => {
    return `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  };

  const hasEventOnDay = (day: number) => {
    const dayStr = getDayString(day);
    return events.some(event => getEventDateString(event) === dayStr);
  };

  const handleMonthChange = (event: any) => {
    const newMonth = parseInt(event.target.value);
    const newDate = new Date(currentDate.getFullYear(), newMonth, 1);
    setCurrentDate(newDate);
    onMonthChange?.(newDate.getFullYear(), newMonth);
  };

  const handleYearChange = (event: any) => {
    const newYear = parseInt(event.target.value);
    const newDate = new Date(newYear, currentDate.getMonth(), 1);
    setCurrentDate(newDate);
    onMonthChange?.(newYear, currentDate.getMonth());
  };

  const handleDayClick = (day: number) => {
    const selectedDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    onDateClick?.(selectedDate);
  };

  const renderCalendarDays = () => {
    const daysInMonth = getDaysInMonth(currentDate);
    const firstDay = getFirstDayOfMonth(currentDate);
    const days = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Empty cells
    for (let i = 0; i < firstDay; i++) {
      days.push(<Box key={`empty-${i}`} sx={{ width: 'calc(100% / 7)', height: 40 }} />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const isTodayDay = isToday(day);
      const hasEvent = hasEventOnDay(day);
      const dayStr = getDayString(day);

      let hasPast = false;
      let hasPresent = false;
      let hasFuture = false;
      let hasOwn = false;
      let hasOther = false;

      if (hasEvent) {
        events.forEach(event => {
          if (getEventDateString(event) !== dayStr) return;

          if (event.is_own_event === false) hasOther = true;
          else hasOwn = true;

          // ✅ Compare using string-based date to avoid timezone issues
          const [year, month, dayNum] = dayStr.split("-").map(Number);
          const eventTime = new Date(year, month - 1, dayNum).getTime();
          const todayTime = today.getTime();

          if (eventTime < todayTime) hasPast = true;
          else if (eventTime === todayTime) hasPresent = true;
          else hasFuture = true;
        });
      }

      days.push(
        <Box
          key={day}
          onClick={() => handleDayClick(day)}
          sx={{
            width: 'calc(100% / 7)',
            height: 40,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            position: 'relative',
            '&:hover': {
              backgroundColor: 'rgba(0, 0, 0, 0.04)',
              borderRadius: '50%',
            },
          }}
        >
          {isTodayDay ? (
            <Box sx={{
              width: 36, height: 36, borderRadius: '50%',
              backgroundColor: '#4caf50',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'white', fontWeight: 500,
            }}>
              {day}
            </Box>
          ) : (
            <Typography sx={{ color: isDarkMode ? '#e2e8f0' : '#333', fontSize: '14px', fontWeight: 400 }}>
              {day}
            </Typography>
          )}

          {/* ✅ Event indicator dots */}
          {hasEvent && (
            <Box sx={{ display: 'flex', gap: '3px', height: 6, mt: 0.5, alignItems: 'center', position: 'absolute', bottom: 4 }}>
              {hasPast && <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EF4444' }} title="Finished Event" />}
              {hasPresent && <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981' }} title="In Process Event" />}
              {hasFuture && <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#3B82F6' }} title="New Event" />}
              {hasOwn && <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EAB308' }} title="My Event" />}
              {hasOther && <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#A855F7' }} title="Other's Event" />}
            </Box>
          )}
        </Box>
      );
    }

    return days;
  };

  const currentYear = currentDate.getFullYear();
  const years = Array.from({ length: 20 }, (_, i) => currentYear - 10 + i);

  return (
    <Paper elevation={0} sx={{
      maxWidth: 320, margin: 'auto', borderRadius: 3,
      border: isDarkMode ? '1px solid #475569' : '1px solid #e0e0e0',
      overflow: 'hidden',
      backgroundColor: isDarkMode ? '#1e293b' : '#ffffff'
    }}>
      {/* Header */}
      <Box sx={{
        display: 'flex', gap: 1, padding: 2, alignItems: 'center',
        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
        borderBottom: isDarkMode ? '1px solid #475569' : '1px solid #e0e0e0'
      }}>
        <Select value={currentDate.getMonth()} onChange={handleMonthChange}
          IconComponent={KeyboardArrowDownIcon}
          MenuProps={{
            PaperProps: { sx: { maxHeight: '150px', overflow: 'auto' } },
            disableScrollLock: true,
            anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
            transformOrigin: { vertical: 'top', horizontal: 'left' }
          }}
          sx={{
            flex: 1,
            '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            '& .MuiSelect-select': { padding: '8px 12px', fontSize: '14px', fontWeight: 600, color: isDarkMode ? '#e2e8f0' : '#333' },
            backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
            '& .MuiSvgIcon-root': { color: isDarkMode ? '#e2e8f0' : 'inherit' }
          }}>
          {monthNames.map((month, index) => (
            <MenuItem key={month} value={index}>{month}</MenuItem>
          ))}
        </Select>

        <Select value={currentYear} onChange={handleYearChange}
          IconComponent={KeyboardArrowDownIcon}
          MenuProps={{
            PaperProps: { sx: { maxHeight: '150px', overflow: 'auto' } },
            disableScrollLock: true,
            anchorOrigin: { vertical: 'bottom', horizontal: 'left' },
            transformOrigin: { vertical: 'top', horizontal: 'left' }
          }}
          sx={{
            '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            '& .MuiSelect-select': { padding: '8px 12px', fontSize: '14px', fontWeight: 600, color: isDarkMode ? '#e2e8f0' : '#333' },
            backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
            '& .MuiSvgIcon-root': { color: isDarkMode ? '#e2e8f0' : 'inherit' }
          }}>
          {years.map(year => (
            <MenuItem key={year} value={year}>{year}</MenuItem>
          ))}
        </Select>
      </Box>

      <Box sx={{ padding: '0 16px 16px 16px' }}>
        {/* Day headers */}
        <Box sx={{ display: 'flex', width: '100%', mb: 1 }}>
          {daysOfWeek.map(day => (
            <Box key={day} sx={{ width: 'calc(100% / 7)', textAlign: 'center', py: 1 }}>
              <Typography variant="body2" sx={{ fontSize: '12px', fontWeight: 500, color: isDarkMode ? '#94a3b8' : '#666' }}>
                {day}
              </Typography>
            </Box>
          ))}
        </Box>

        {/* Calendar days */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap' }}>
          {renderCalendarDays()}
        </Box>
      </Box>
    </Paper>
  );
};

export default Calendar;