
import React, { useState, useEffect } from 'react';
import { CalendarEvent } from '../types';
import { formatTime } from '../utils/date';
import { Category } from '../types';
import { TrashIcon, BellIcon, TagIcon } from './icons';

interface DayViewProps {
  selectedDate: Date;
  events: CalendarEvent[];
  onEventDelete: (eventId: string) => void;
  onEventReschedule: (eventId: string, newStart: Date) => void;
}

const categoryStyles: Record<Category, { border: string, bg: string, text: string, iconBg: string }> = {
  [Category.Work]: { border: 'border-blue-400', bg: 'bg-blue-900/30', text: 'text-blue-300', iconBg: 'bg-blue-500/20' },
  [Category.Personal]: { border: 'border-green-400', bg: 'bg-green-900/30', text: 'text-green-300', iconBg: 'bg-green-500/20' },
  [Category.Meeting]: { border: 'border-purple-400', bg: 'bg-purple-900/30', text: 'text-purple-300', iconBg: 'bg-purple-500/20' },
  [Category.Task]: { border: 'border-yellow-400', bg: 'bg-yellow-900/30', text: 'text-yellow-300', iconBg: 'bg-yellow-500/20' },
  [Category.Reminder]: { border: 'border-pink-400', bg: 'bg-pink-900/30', text: 'text-pink-300', iconBg: 'bg-pink-500/20' },
  [Category.Health]: { border: 'border-red-400', bg: 'bg-red-900/30', text: 'text-red-300', iconBg: 'bg-red-500/20' },
};

const PIXELS_PER_HOUR = 80;
const TOTAL_HOURS = 24;

const CurrentTimeIndicator: React.FC = () => {
    const [currentTime, setCurrentTime] = useState(new Date());

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 60000); // Update every minute
        return () => clearInterval(timer);
    }, []);

    const minutes = currentTime.getHours() * 60 + currentTime.getMinutes();
    const top = (minutes / 60) * PIXELS_PER_HOUR;

    return (
        <div className="absolute left-12 right-0 z-20" style={{ top: `${top}px` }}>
            <div className="relative h-px bg-red-400">
                <div className="absolute -left-1.5 -top-1.5 w-3 h-3 bg-red-400 rounded-full border-2 border-slate-900"></div>
            </div>
        </div>
    );
};


const DayView: React.FC<DayViewProps> = ({ selectedDate, events, onEventDelete, onEventReschedule }) => {
  const formattedDate = selectedDate.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, event: CalendarEvent) => {
    const originalId = event.id.split('_')[0];
    e.dataTransfer.setData('text/plain', originalId);
    e.dataTransfer.effectAllowed = 'move';
    (e.target as HTMLDivElement).style.opacity = '0.5';
  };
  
  const handleDragEnd = (e: React.DragEvent<HTMLDivElement>) => {
    (e.target as HTMLDivElement).style.opacity = '1';
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const eventId = e.dataTransfer.getData('text/plain');
    const timeline = e.currentTarget;
    const rect = timeline.getBoundingClientRect();
    const y = e.clientY - rect.top;

    const totalMinutes = (y / (PIXELS_PER_HOUR * TOTAL_HOURS)) * TOTAL_HOURS * 60;
    const snappedMinutes = Math.round(totalMinutes / 15) * 15;
    
    const hours = Math.floor(snappedMinutes / 60);
    const minutes = snappedMinutes % 60;

    const newStart = new Date(selectedDate);
    newStart.setHours(hours, minutes, 0, 0);

    onEventReschedule(eventId, newStart);
  };

  return (
    <div className="h-full flex flex-col">
      <h2 className="text-xl font-semibold text-slate-100 mb-4">{formattedDate}</h2>
      <div 
        className="flex-grow relative" 
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <CurrentTimeIndicator />
        {/* Hour markers */}
        <div className="absolute top-0 left-0 right-0">
            {Array.from({ length: TOTAL_HOURS }).map((_, i) => (
                <div key={i} className="relative" style={{height: `${PIXELS_PER_HOUR}px`}}>
                    <div className="text-xs text-slate-500 absolute -top-2 left-0 w-10 text-right pr-2">
                        {i > 0 ? formatTime(new Date(0,0,0, i)) : ''}
                    </div>
                    <div className="h-px bg-slate-800 ml-12"></div>
                </div>
            ))}
        </div>
        
        {/* Events */}
        <div className="relative h-full ml-12">
            {events.map(event => {
                const styles = categoryStyles[event.category];
                const startMinutes = event.start.getHours() * 60 + event.start.getMinutes();
                const endMinutes = event.end.getHours() * 60 + event.end.getMinutes();
                const durationMinutes = Math.max(15, endMinutes - startMinutes);

                const top = (startMinutes / 60) * PIXELS_PER_HOUR;
                const height = (durationMinutes / 60) * PIXELS_PER_HOUR;

                return (
                    <div
                      key={event.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, event)}
                      onDragEnd={handleDragEnd}
                      className={`absolute left-2 right-0 p-3 rounded-lg border-l-4 ${styles.border} ${styles.bg} group cursor-grab active:cursor-grabbing transition-all duration-200`}
                      style={{ top: `${top}px`, height: `${height}px`, backdropFilter: 'blur(10px)' }}
                      title={`${event.title}\n${formatTime(event.start)} - ${formatTime(event.end)}`}
                    >
                         <div className="flex justify-between items-start h-full">
                             <div className="overflow-hidden flex flex-col justify-between h-full">
                                <div>
                                    <p className={`font-semibold text-slate-100 text-sm truncate`}>{event.title}</p>
                                    <p className={`text-xs ${styles.text}`}>{formatTime(event.start)} - {formatTime(event.end)}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <div className={`flex items-center gap-1.5 p-1 rounded-md text-xs ${styles.iconBg} ${styles.text}`}>
                                        <TagIcon className="w-3 h-3"/>
                                        <span>{event.category}</span>
                                    </div>
                                    {event.reminderMinutes && 
                                    <div className="flex items-center gap-1.5 p-1 rounded-md text-xs bg-yellow-500/20 text-yellow-300">
                                        <BellIcon className="w-3 h-3" />
                                        <span>{event.reminderMinutes} min</span>
                                    </div>
                                    }
                                </div>
                             </div>
                             <button onClick={() => onEventDelete(event.id)} className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-500 hover:text-red-400 p-1 flex-shrink-0">
                                 <TrashIcon className="w-4 h-4" />
                             </button>
                         </div>
                    </div>
                );
            })}
        </div>
        {events.length === 0 && (
          <div className="text-center text-slate-500 pt-20">
            <p>No events scheduled for this day.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default DayView;
