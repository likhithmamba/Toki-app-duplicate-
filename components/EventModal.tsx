
import React, { useState, useEffect } from 'react';
import { CalendarEvent, Category, RecurrenceFrequency, RecurrenceRule } from '../types';
import { XMarkIcon, ExclamationTriangleIcon, CalendarIcon, ClockIcon, TagIcon, BellIcon } from './icons';
import { formatDateForDateInput, formatTime } from '../utils/date';


interface EventModalProps {
  event: Omit<CalendarEvent, 'id'>;
  onSave: (event: Omit<CalendarEvent, 'id'>) => void;
  onCancel: () => void;
  onDataChange: (event: Omit<CalendarEvent, 'id'>) => void;
  conflict: CalendarEvent | null;
}

const EventModal: React.FC<EventModalProps> = ({ event, onSave, onCancel, onDataChange, conflict }) => {
  const [editedEvent, setEditedEvent] = useState(event);

  useEffect(() => {
    setEditedEvent(event);
  }, [event]);

  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onCancel]);

  const updateEvent = (updatedPart: Partial<Omit<CalendarEvent, 'id'>>) => {
      const newEvent = { ...editedEvent, ...updatedPart };
      setEditedEvent(newEvent);
      onDataChange(newEvent);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    updateEvent({ [name]: value });
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const [datePart, timePart] = editedEvent[name === 'start' ? 'start' : 'end'].toISOString().split('T');
    
    let newDate;
    if (e.target.type === 'date') {
        newDate = new Date(`${value}T${timePart}`);
    } else { // time
        newDate = new Date(`${datePart}T${value}:00.000Z`);
    }

    if (name === 'start' && editedEvent.end > editedEvent.start) {
      const duration = editedEvent.end.getTime() - editedEvent.start.getTime();
      const newEnd = new Date(newDate.getTime() + duration);
      updateEvent({ start: newDate, end: newEnd });
    } else {
      updateEvent({ [name]: newDate });
    }
  };

  const handleReminderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    const reminder = value ? parseInt(value, 10) : undefined;

    const { reminderMinutes, ...rest } = editedEvent;
    const newEvent = reminder !== undefined ? { ...rest, reminderMinutes: reminder } : rest;

    setEditedEvent(newEvent);
    onDataChange(newEvent);
  };

  const handleRecurrenceChange = (e: React.ChangeEvent<HTMLSelectElement | HTMLInputElement>) => {
    const { name, value } = e.target;
    const currentRule = editedEvent.recurrenceRule || { frequency: RecurrenceFrequency.None };
    let newRule: RecurrenceRule | undefined = { ...currentRule };

    if (name === 'frequency') {
        const newFrequency = value as RecurrenceFrequency;
        if (newFrequency === RecurrenceFrequency.None) {
            newRule = undefined;
        } else {
            newRule.frequency = newFrequency;
        }
    }
    if (name === 'until' && newRule) {
        newRule.until = value;
    }
    
    const { recurrenceRule, ...rest } = editedEvent;
    const newEvent = newRule ? { ...rest, recurrenceRule: newRule } : rest;

    setEditedEvent(newEvent);
    onDataChange(newEvent);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(editedEvent);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-glass rounded-xl shadow-2xl w-full max-w-lg border border-slate-700/80">
        <form onSubmit={handleSubmit}>
            <div className="p-6">
                <div className="flex items-start justify-between mb-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-100">Event Details</h2>
                        <p className="text-sm text-slate-400">Create or update your event.</p>
                    </div>
                    <button type="button" onClick={onCancel} className="p-1.5 rounded-full text-slate-400 hover:bg-slate-700 hover:text-white transition-colors">
                        <XMarkIcon className="w-5 h-5" />
                    </button>
                </div>
                
                <div className="space-y-5">
                  {conflict && (
                      <div className="bg-yellow-900/50 border border-yellow-400/50 text-yellow-300 text-sm rounded-lg p-3 flex items-start gap-3">
                          <ExclamationTriangleIcon className="w-5 h-5 mt-0.5 text-yellow-400 flex-shrink-0" />
                          <div>
                              <p className="font-semibold">Scheduling Conflict</p>
                              <p>This event overlaps with "{conflict.title}" ({formatTime(conflict.start)} - {formatTime(conflict.end)}).</p>
                          </div>
                      </div>
                  )}

                  <input type="text" id="title" name="title" value={editedEvent.title} onChange={handleChange} placeholder="Event Title" className="w-full text-lg font-semibold bg-transparent border-b border-slate-700 focus:border-purple-500 py-2 focus:ring-0 outline-none transition-colors" required />

                   {/* Date and Time */}
                  <div className="flex items-center gap-4">
                      <CalendarIcon className="w-5 h-5 text-slate-400 flex-shrink-0"/>
                      <div className="grid grid-cols-2 gap-4 flex-grow">
                        <input type="date" name="start" value={formatDateForDateInput(editedEvent.start)} onChange={handleDateChange} className="w-full bg-slate-700/80 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none text-sm"/>
                        <input type="date" name="end" value={formatDateForDateInput(editedEvent.end)} onChange={handleDateChange} className="w-full bg-slate-700/80 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none text-sm"/>
                      </div>
                  </div>
                  <div className="flex items-center gap-4">
                      <ClockIcon className="w-5 h-5 text-slate-400 flex-shrink-0"/>
                      <div className="grid grid-cols-2 gap-4 flex-grow">
                        <input type="time" name="start" value={formatTime(editedEvent.start, true)} onChange={handleDateChange} className="w-full bg-slate-700/80 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none text-sm"/>
                        <input type="time" name="end" value={formatTime(editedEvent.end, true)} onChange={handleDateChange} className="w-full bg-slate-700/80 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none text-sm"/>
                      </div>
                  </div>
                  
                  {/* Details */}
                   <div className="flex items-center gap-4">
                      <TagIcon className="w-5 h-5 text-slate-400 flex-shrink-0"/>
                      <select id="category" name="category" value={editedEvent.category} onChange={handleChange} className="w-full bg-slate-700/80 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none text-sm">
                        {Object.values(Category).map(cat => <option key={cat} value={cat}>{cat}</option>)}
                      </select>
                   </div>
                   <div className="flex items-center gap-4">
                      <BellIcon className="w-5 h-5 text-slate-400 flex-shrink-0"/>
                       <select id="reminderMinutes" name="reminderMinutes" value={editedEvent.reminderMinutes || ''} onChange={handleReminderChange} className="w-full bg-slate-700/80 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none text-sm">
                            <option value="">No reminder</option>
                            <option value="5">5 minutes before</option>
                            <option value="15">15 minutes before</option>
                            <option value="30">30 minutes before</option>
                            <option value="60">1 hour before</option>
                        </select>
                   </div>

                  <textarea id="description" name="description" value={editedEvent.description || ''} onChange={handleChange} rows={2} placeholder="Add a description..." className="w-full bg-slate-700/80 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none text-sm"></textarea>

                  {/* Recurrence */}
                  <div className="border-t border-slate-700/80 pt-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <select id="frequency" name="frequency" value={editedEvent.recurrenceRule?.frequency || RecurrenceFrequency.None} onChange={handleRecurrenceChange} className="w-full bg-slate-700/80 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none capitalize text-sm">
                            {Object.values(RecurrenceFrequency).map(freq => <option key={freq} value={freq}>{freq === 'none' ? 'Does not repeat' : `Repeats ${freq}`}</option>)}
                        </select>
                        {editedEvent.recurrenceRule?.frequency && editedEvent.recurrenceRule.frequency !== RecurrenceFrequency.None && (
                            <input type="date" id="until" name="until" value={editedEvent.recurrenceRule.until ? formatDateForDateInput(editedEvent.recurrenceRule.until) : ''} onChange={handleRecurrenceChange} className="w-full bg-slate-700/80 border border-slate-600 rounded-md p-2 focus:ring-2 focus:ring-purple-500 outline-none text-sm"/>
                        )}
                    </div>
                  </div>
                </div>
            </div>
            <div className="flex justify-end gap-3 p-4 bg-slate-800/50 border-t border-slate-700/80 rounded-b-xl">
                <button type="button" onClick={onCancel} className="px-4 py-2 rounded-md bg-slate-600/50 text-slate-200 hover:bg-slate-600 transition-colors text-sm font-semibold">Cancel</button>
                <button type="submit" className="px-4 py-2 rounded-md bg-purple-600 text-white hover:bg-purple-700 transition-colors font-semibold disabled:bg-slate-700 disabled:text-slate-400 disabled:cursor-not-allowed text-sm" disabled={!editedEvent.title}>Save Event</button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default EventModal;
