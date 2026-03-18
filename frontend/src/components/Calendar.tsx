import * as React from 'react';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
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
  const themeContext = React.useContext(ThemeContext)
  const isDarkMode = themeContext?.isDarkMode ?? false
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    return new Date(year, month, 1).getDay();
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  const getEventDate = (event: CalendarEvent): Date => {
    const raw = event.eventDate ?? event.date;
    if (!raw) return new Date();
    if (raw instanceof Date) return raw;
    // Handle both "YYYY-MM-DD" and "YYYY-MM-DDTHH:mm..." formats
    const dateString = (raw as string).split('T')[0];
    return new Date(dateString + 'T00:00:00');
  };

  const hasEventOnDay = (day: number) => {
    return events.some(event => {
      const d = getEventDate(event);
      return (
        d.getDate() === day &&
        d.getMonth() === currentDate.getMonth() &&
        d.getFullYear() === currentDate.getFullYear()
      );
    });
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

    // Empty cells for days before the month starts
    for (let i = 0; i < firstDay; i++) {
      days.push(
        <Box key={`empty-${i}`} sx={{ width: 'calc(100% / 7)', height: 40 }} />
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      const isTodayDay = isToday(day);
      const hasEvent = hasEventOnDay(day);

      let hasPast = false;
      let hasPresent = false;
      let hasFuture = false;
      let hasOwn = false;
      let hasOther = false;

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (hasEvent) {
        events.forEach(event => {
          const d = getEventDate(event);
          if (
            d.getDate() === day &&
            d.getMonth() === currentDate.getMonth() &&
            d.getFullYear() === currentDate.getFullYear()
          ) {
            if (event.is_own_event === false) hasOther = true;
            else hasOwn = true;

            const eventTime = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
            const todayTime = today.getTime();

            if (eventTime < todayTime) hasPast = true;
            else if (eventTime === todayTime) hasPresent = true;
            else hasFuture = true;
          }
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
            <Box
              sx={{
                width: 36,
                height: 36,
                borderRadius: '50%',
                backgroundColor: '#4caf50',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'white',
                fontWeight: 500,
              }}
            >
              {day}
            </Box>
          ) : (
            <Typography
              sx={{
                color: isDarkMode ? '#e2e8f0' : '#333',
                fontSize: '14px',
                fontWeight: 400,
              }}
            >
              {day}
            </Typography>
          )}

          {/* Event indicator dots */}
          {hasEvent && (
            <Box sx={{ display: 'flex', gap: '3px', height: 6, mt: 0.5, alignItems: 'center', position: 'absolute', bottom: 4 }}>
              {hasPast && (
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EF4444' }} title="Finished Event" />
              )}
              {hasPresent && (
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#10B981' }} title="In Process Event" />
              )}
              {hasFuture && (
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#3B82F6' }} title="New Event" />
              )}
              {hasOwn && (
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#EAB308' }} title="My Event" />
              )}
              {hasOther && (
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: '#A855F7' }} title="Other's Event" />
              )}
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
    <Paper
      elevation={0}
      sx={{
        maxWidth: 320,
        margin: 'auto',
        borderRadius: 3,
        border: isDarkMode ? '1px solid #475569' : '1px solid #e0e0e0',
        overflow: 'hidden',
        backgroundColor: isDarkMode ? '#1e293b' : '#ffffff'
      }}
    >
      {/* Header with month and year dropdowns */}
      <Box sx={{
        display: 'flex',
        gap: 1,
        padding: 2,
        alignItems: 'center',
        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
        borderBottom: isDarkMode ? '1px solid #475569' : '1px solid #e0e0e0'
      }}>
        <Select
          value={currentDate.getMonth()}
          onChange={handleMonthChange}
          IconComponent={KeyboardArrowDownIcon}
          MenuProps={{
            PaperProps: {
              sx: {
                maxHeight: '150px',
                overflow: 'auto'
              }
            },
            disableScrollLock: true,
            anchorOrigin: {
              vertical: 'bottom',
              horizontal: 'left',
            },
            transformOrigin: {
              vertical: 'top',
              horizontal: 'left',
            }
          }}
          sx={{
            flex: 1,
            '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            '& .MuiSelect-select': {
              padding: '8px 12px',
              fontSize: '14px',
              fontWeight: 600,
              color: isDarkMode ? '#e2e8f0' : '#333',
            },
            backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
            '& .MuiSvgIcon-root': {
              color: isDarkMode ? '#e2e8f0' : 'inherit'
            }
          }}
        >
          {monthNames.map((month, index) => (
            <MenuItem key={month} value={index}>
              {month}
            </MenuItem>
          ))}
        </Select>

        <Select
          value={currentYear}
          onChange={handleYearChange}
          IconComponent={KeyboardArrowDownIcon}
          MenuProps={{
            PaperProps: {
              sx: {
                maxHeight: '150px',
                overflow: 'auto'
              }
            },
            disableScrollLock: true,
            anchorOrigin: {
              vertical: 'bottom',
              horizontal: 'left',
            },
            transformOrigin: {
              vertical: 'top',
              horizontal: 'left',
            }
          }}
          sx={{
            '& .MuiOutlinedInput-notchedOutline': { border: 'none' },
            '& .MuiSelect-select': {
              padding: '8px 12px',
              fontSize: '14px',
              fontWeight: 600,
              color: isDarkMode ? '#e2e8f0' : '#333',
            },
            backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
            '& .MuiSvgIcon-root': {
              color: isDarkMode ? '#e2e8f0' : 'inherit'
            }
          }}
        >
          {years.map(year => (
            <MenuItem key={year} value={year}>
              {year}
            </MenuItem>
          ))}
        </Select>
      </Box>

      <Box sx={{ padding: '0 16px 16px 16px' }}>
        {/* Day headers */}
        <Box sx={{ display: 'flex', width: '100%', mb: 1 }}>
          {daysOfWeek.map(day => (
            <Box
              key={day}
              sx={{
                width: 'calc(100% / 7)',
                textAlign: 'center',
                py: 1,
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontSize: '12px',
                  fontWeight: 500,
                  color: isDarkMode ? '#94a3b8' : '#666'
                }}
              >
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
