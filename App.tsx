
import React, { useState, useCallback, useMemo } from 'react';
import { CalendarEvent, Category } from './types';
import { parseEventWithGemini } from './services/geminiService';
import { expandRecurringEvents } from './utils/recurrence';
import { detectConflict } from './utils/conflict';
import { isSameDay } from './utils/date';
import Calendar from './components/Calendar';
import DayView from './components/DayView';
import EventModal from './components/EventModal';
import Analytics from './components/Analytics';
import { PlusIcon, SparklesIcon } from './components/icons';

const App: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([
    // Initial sample data
    {
      id: '1',
      title: 'Team Standup',
      start: new Date(new Date().setHours(9, 0, 0, 0)),
      end: new Date(new Date().setHours(9, 15, 0, 0)),
      category: Category.Work,
      description: 'Daily sync with the engineering team.',
      recurrenceRule: {
        frequency: 'daily',
        until: new Date(new Date().setDate(new Date().getDate() + 30)).toISOString().split('T')[0]
      }
    },
    {
      id: '2',
      title: 'Design Review',
      start: new Date(new Date().setHours(11, 0, 0, 0)),
      end: new Date(new Date().setHours(12, 30, 0, 0)),
      category: Category.Meeting,
      description: 'Review new mockups for the dashboard.'
    },
    {
        id: '3',
        title: 'Lunch Break',
        start: new Date(new Date().setHours(12, 30, 0, 0)),
        end: new Date(new Date().setHours(13, 30, 0, 0)),
        category: Category.Personal,
        description: 'Time to eat!'
    }
  ]);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedEvent, setParsedEvent] = useState<Omit<CalendarEvent, 'id'> | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [conflict, setConflict] = useState<CalendarEvent | null>(null);

  const handleParseEvent = useCallback(async () => {
    if (!inputValue.trim()) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await parseEventWithGemini(inputValue);
      if (result) {
        const conflict = detectConflict(result, events);
        setConflict(conflict);
        setParsedEvent(result);
        setIsModalOpen(true);
      } else {
        setError('Could not understand the event. Please try a different phrasing.');
      }
    } catch (err) {
      setError('Failed to connect to the AI service. Please check your connection or API key.');
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, events]);

  const handleManualAddEvent = () => {
    const defaultStart = new Date(selectedDate);
    const now = new Date();

    if (isSameDay(selectedDate, now)) {
        defaultStart.setHours(now.getHours() + 1, 0, 0, 0);
    } else {
        defaultStart.setHours(9, 0, 0, 0);
    }

    const defaultEnd = new Date(defaultStart.getTime() + 60 * 60 * 1000);

    const newEvent: Omit<CalendarEvent, 'id'> = {
        title: '',
        start: defaultStart,
        end: defaultEnd,
        category: Category.Task,
        description: '',
    };

    setParsedEvent(newEvent);
    setConflict(null);
    setIsModalOpen(true);
  };

  const handleSaveEvent = (eventToSave: Omit<CalendarEvent, 'id'>) => {
    setEvents(prev => [...prev, { ...eventToSave, id: Date.now().toString() }]);
    setIsModalOpen(false);
    setParsedEvent(null);
    setInputValue('');
    setConflict(null);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setParsedEvent(null);
    setConflict(null);
  };
  
  const handleEventDelete = (eventId: string) => {
    const originalId = eventId.split('_')[0];
    const eventToDelete = events.find(e => e.id === originalId);

    if (eventToDelete?.recurrenceRule && eventToDelete.recurrenceRule.frequency !== 'none') {
        if (window.confirm('This is a recurring event. Do you want to delete all occurrences?')) {
            setEvents(events.filter(e => e.id !== originalId));
        }
    } else {
        setEvents(events.filter(e => e.id !== originalId));
    }
  };

  const handleEventReschedule = (eventId: string, newStart: Date) => {
    setEvents(prevEvents => prevEvents.map(event => {
        if (event.id === eventId) {
            const duration = event.end.getTime() - event.start.getTime();
            const newEnd = new Date(newStart.getTime() + duration);
            return { ...event, start: newStart, end: newEnd };
        }
        return event;
    }));
  };

  const handleModalDataChange = (updatedData: Omit<CalendarEvent, 'id'>) => {
      setParsedEvent(updatedData);
      const conflict = detectConflict(updatedData, events);
      setConflict(conflict);
  };

  const todaysEvents = useMemo(() => {
    const startOfDay = new Date(selectedDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(selectedDate);
    endOfDay.setHours(23, 59, 59, 999);
    
    return expandRecurringEvents(events, startOfDay, endOfDay)
      .sort((a,b) => a.start.getTime() - b.start.getTime());
      
  }, [events, selectedDate]);

  return (
    <div className="min-h-screen bg-slate-900 text-slate-300 font-sans">
      <div className="flex h-screen">
        {/* Sidebar */}
        <aside className="w-80 h-full bg-slate-900 border-r border-slate-800 p-6 flex flex-col gap-8">
            <header>
                <h1 className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-cyan-400">
                Toki AI
                </h1>
                <p className="text-slate-500 text-sm">Your intelligent calendar</p>
            </header>
            <button
                onClick={handleManualAddEvent}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-600 text-slate-100 rounded-lg hover:bg-purple-700 transition-all duration-200 font-semibold shadow-lg shadow-purple-900/30 text-sm"
            >
                <PlusIcon className="w-5 h-5" />
                <span>Create New Event</span>
            </button>
            <div className="flex-shrink-0">
                <Calendar 
                    selectedDate={selectedDate} 
                    onDateSelect={setSelectedDate} 
                    events={events}
                />
            </div>
             <div className="flex-grow">
              <Analytics events={events} />
            </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 flex flex-col h-screen overflow-hidden">
            <div className="p-6">
                <div className="relative">
                    <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                        <SparklesIcon className="w-5 h-5 text-purple-400" />
                    </div>
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleParseEvent()}
                        placeholder="Create event: 'Project sync with Alex tomorrow at 3pm for 45 minutes, remind me 10 mins before'"
                        className="w-full pl-12 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 outline-none transition duration-200 text-sm"
                        disabled={isLoading}
                    />
                    {isLoading && (
                        <div className="absolute inset-y-0 right-0 flex items-center pr-4">
                            <div className="w-5 h-5 border-2 border-t-transparent border-purple-400 rounded-full animate-spin"></div>
                        </div>
                    )}
                </div>
                {error && <p className="text-red-400 text-center mt-2 text-sm">{error}</p>}
            </div>
            
            <div className="flex-1 overflow-y-auto px-6 pb-6">
                 <DayView 
                    selectedDate={selectedDate} 
                    events={todaysEvents} 
                    onEventDelete={handleEventDelete}
                    onEventReschedule={handleEventReschedule}
                />
            </div>
        </main>
      </div>

      {isModalOpen && parsedEvent && (
        <EventModal
          event={parsedEvent}
          onSave={handleSaveEvent}
          onCancel={handleCloseModal}
          onDataChange={handleModalDataChange}
          conflict={conflict}
        />
      )}
    </div>
  );
};

export default App;
