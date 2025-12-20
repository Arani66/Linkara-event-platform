import * as React from 'react';
import { styled } from '@mui/material/styles';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const CalendarHeader = styled(Box)(({ theme }) => ({
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: theme.spacing(2),
  borderBottom: `1px solid ${theme.palette.divider}`,
}));

const DayCell = styled(Paper)<{ isToday?: boolean; hasEvent?: boolean }>(({ theme, isToday, hasEvent }) => ({
  minHeight: '80px',
  padding: theme.spacing(1),
  cursor: 'pointer',
  position: 'relative',
  backgroundColor: isToday ? theme.palette.primary.light : 'transparent',
  '&:hover': {
    backgroundColor: theme.palette.action.hover,
  },
  ...(hasEvent && {
    '&::after': {
      content: '""',
      position: 'absolute',
      bottom: '8px',
      left: '50%',
      transform: 'translateX(-50%)',
      width: '6px',
      height: '6px',
      borderRadius: '50%',
      backgroundColor: theme.palette.primary.main,
    },
  }),
}));

const DayHeader = styled(Box)(({ theme }) => ({
  padding: theme.spacing(1),
  textAlign: 'center',
  fontWeight: 'bold',
  color: theme.palette.text.secondary,
  flex: '1 0 14.28%',
}));

const CalendarGrid = styled(Box)({
  display: 'flex',
  flexWrap: 'wrap',
  gap: '8px',
});

const DayCellWrapper = styled(Box)({
  flex: '1 0 calc(14.28% - 8px)',
  minWidth: 'calc(14.28% - 8px)',
});

interface CalendarEvent {
  id: string;
  date: Date;
  title: string;
  description?: string;
  // Google Calendar fields (for future integration)
  googleEventId?: string;
  meetLink?: string;
}

interface CalendarProps {
  events?: CalendarEvent[];
  onDateClick?: (date: Date) => void;
  onMonthChange?: (year: number, month: number) => void;
}

const Calendar: React.FC<CalendarProps> = ({ events = [], onDateClick, onMonthChange }) => {
  const [currentDate, setCurrentDate] = React.useState(new Date());

  const daysOfWeek = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  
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

  const formatMonthYear = (date: Date) => {
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const isToday = (day: number) => {
    const today = new Date();
    return (
      day === today.getDate() &&
      currentDate.getMonth() === today.getMonth() &&
      currentDate.getFullYear() === today.getFullYear()
    );
  };

  const hasEventOnDay = (day: number) => {
    const dateToCheck = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    return events.some(event => {
      const eventDate = new Date(event.date);
      return (
        eventDate.getDate() === day &&
        eventDate.getMonth() === currentDate.getMonth() &&
        eventDate.getFullYear() === currentDate.getFullYear()
      );
    });
  };

  const handlePreviousMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1);
    setCurrentDate(newDate);
    onMonthChange?.(newDate.getFullYear(), newDate.getMonth());
  };

  const handleNextMonth = () => {
    const newDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
    setCurrentDate(newDate);
    onMonthChange?.(newDate.getFullYear(), newDate.getMonth());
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
        <DayCellWrapper key={`empty-${i}`}>
          <DayCell elevation={0} />
        </DayCellWrapper>
      );
    }

    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(
        <DayCellWrapper key={day}>
          <DayCell
            elevation={1}
            isToday={isToday(day)}
            hasEvent={hasEventOnDay(day)}
            onClick={() => handleDayClick(day)}
          >
            <Typography variant="body2" sx={{ fontWeight: isToday(day) ? 'bold' : 'normal' }}>
              {day}
            </Typography>
          </DayCell>
        </DayCellWrapper>
      );
    }

    return days;
  };

  return (
    <Paper elevation={3} sx={{ maxWidth: 800, margin: 'auto' }}>
      <CalendarHeader>
        <IconButton onClick={handlePreviousMonth} aria-label="previous month">
          <ChevronLeftIcon />
        </IconButton>
        <Typography variant="h5" component="h2">
          {formatMonthYear(currentDate)}
        </Typography>
        <IconButton onClick={handleNextMonth} aria-label="next month">
          <ChevronRightIcon />
        </IconButton>
      </CalendarHeader>

      <Box sx={{ padding: 2 }}>
        {/* Day headers */}
        <Box sx={{ display: 'flex', width: '100%' }}>
          {daysOfWeek.map(day => (
            <DayHeader key={day}>
              <Typography variant="body2">{day}</Typography>
            </DayHeader>
          ))}
        </Box>

        {/* Calendar days */}
        <CalendarGrid sx={{ marginTop: 1 }}>
          {renderCalendarDays()}
        </CalendarGrid>
      </Box>

      <Box sx={{ padding: 2, borderTop: 1, borderColor: 'divider' }}>
        <Typography variant="caption" color="text.secondary">
          • Click on a date to view or add events
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          • Dots indicate days with events
        </Typography>
        <Typography variant="caption" color="text.secondary" display="block">
          • Google Calendar integration ready for backend implementation
        </Typography>
      </Box>
    </Paper>
  );
};

export default Calendar;
