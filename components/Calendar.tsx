
import React from 'react';
import { CalendarEvent, Category } from '../types';
import { getMonthYearString, getWeekdayStrings, getCalendarGridDates, isSameDay } from '../utils/date';
import { expandRecurringEvents } from '../utils/recurrence';
import { ChevronLeftIcon, ChevronRightIcon } from './icons';

interface CalendarProps {
  selectedDate: Date;
  onDateSelect: (date: Date) => void;
  events: CalendarEvent[];
}

const categoryColors: Record<Category, string> = {
  [Category.Work]: 'bg-blue-500',
  [Category.Personal]: 'bg-green-500',
  [Category.Meeting]: 'bg-purple-500',
  [Category.Task]: 'bg-yellow-500',
  [Category.Reminder]: 'bg-pink-500',
  [Category.Health]: 'bg-red-500',
};

const Calendar: React.FC<CalendarProps> = ({ selectedDate, onDateSelect, events }) => {
  const [viewDate, setViewDate] = React.useState(new Date());

  const gridDates = React.useMemo(() => getCalendarGridDates(viewDate), [viewDate]);
  const weekdays = React.useMemo(() => getWeekdayStrings('short'), []);
  const today = new Date();

  const changeMonth = (offset: number) => {
    setViewDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + offset);
      return newDate;
    });
  };

  const monthlyOccurrences = React.useMemo(() => {
      const startOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth(), 1);
      const endOfMonth = new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 0);
      endOfMonth.setHours(23, 59, 59, 999);
      return expandRecurringEvents(events, startOfMonth, endOfMonth);
  }, [events, viewDate]);

  const eventsByDate = React.useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    monthlyOccurrences.forEach(event => {
      const dateKey = event.start.toDateString();
      if (!map.has(dateKey)) {
        map.set(dateKey, []);
      }
      map.get(dateKey)!.push(event);
    });
    return map;
  }, [monthlyOccurrences]);

  return (
    <div className="text-slate-300">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-base font-semibold text-slate-200">{getMonthYearString(viewDate)}</h2>
        <div className="flex items-center gap-1">
            <button onClick={() => changeMonth(-1)} className="p-1 rounded-md hover:bg-slate-700 transition-colors">
              <ChevronLeftIcon className="w-5 h-5 text-slate-400" />
            </button>
            <button onClick={() => changeMonth(1)} className="p-1 rounded-md hover:bg-slate-700 transition-colors">
              <ChevronRightIcon className="w-5 h-5 text-slate-400" />
            </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-y-2 text-center text-xs text-slate-500 mb-2">
        {weekdays.map(day => <div key={day}>{day.slice(0,2)}</div>)}
      </div>

      <div className="grid grid-cols-7 gap-y-2">
        {gridDates.map((date, index) => {
          if (!date) return <div key={`empty-${index}`} className="aspect-square"></div>;
          
          const isToday = isSameDay(date, today);
          const isSelected = isSameDay(date, selectedDate);
          const dayEvents = eventsByDate.get(date.toDateString()) || [];
          
          const dayClasses = `
            relative aspect-square flex items-center justify-center rounded-lg transition-colors duration-200 cursor-pointer text-xs font-medium
            ${isSelected ? 'bg-purple-600 text-white' : 'hover:bg-slate-800'}
            ${date.getMonth() !== viewDate.getMonth() ? 'text-slate-600' : 'text-slate-300'}
            ${isToday ? 'text-cyan-400' : ''}
          `;

          return (
            <div 
              key={date.toISOString()} 
              className={dayClasses} 
              onClick={() => onDateSelect(date)}
            >
              <span>{date.getDate()}</span>
              {dayEvents.length > 0 && (
                <div className={`absolute bottom-1.5 w-1 h-1 rounded-full ${categoryColors[dayEvents[0].category] || 'bg-slate-500'}`}></div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Calendar;
