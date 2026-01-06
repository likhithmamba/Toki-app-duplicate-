
export const getDaysInMonth = (date: Date): Date[] => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const startDate = new Date(year, month, 1);
  const endDate = new Date(year, month + 1, 0);

  const days: Date[] = [];
  for (let i = 1; i <= endDate.getDate(); i++) {
    days.push(new Date(year, month, i));
  }
  return days;
};

export const getMonthYearString = (date: Date): string => {
  return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
};

export const getWeekdayStrings = (length: 'short' | 'long' = 'short'): string[] => {
  const weekdays: string[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(2023, 0, i + 1); // A week starting on Sunday
    weekdays.push(d.toLocaleDateString('en-US', { weekday: length }));
  }
  return weekdays;
};

export const getCalendarGridDates = (date: Date): (Date | null)[] => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDayOfMonth = new Date(year, month, 1);
  const lastDayOfMonth = new Date(year, month + 1, 0);
  
  const grid: (Date | null)[] = [];
  
  // Add empty cells for days before the 1st
  for (let i = 0; i < firstDayOfMonth.getDay(); i++) {
    grid.push(null);
  }
  
  // Add all days of the month
  for (let i = 1; i <= lastDayOfMonth.getDate(); i++) {
    grid.push(new Date(year, month, i));
  }
  
  return grid;
};

export const isSameDay = (date1: Date, date2: Date): boolean => {
  return (
    date1.getFullYear() === date2.getFullYear() &&
    date1.getMonth() === date2.getMonth() &&
    date1.getDate() === date2.getDate()
  );
};

export const formatTime = (date: Date, use24HourFormat = false): string => {
    if (use24HourFormat) {
        return date.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

export const formatDateForDateInput = (date: Date | string): string => {
    // Handles both ISO strings from recurrence rules and Date objects
    const d = new Date(date);
    // Adjust for timezone offset to prevent the date from being off by one day
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().split('T')[0];
};
