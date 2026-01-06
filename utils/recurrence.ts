
import { CalendarEvent, RecurrenceFrequency } from '../types';

export const expandRecurringEvents = (
  events: CalendarEvent[],
  viewStart: Date,
  viewEnd: Date
): CalendarEvent[] => {
  const allOccurrences: CalendarEvent[] = [];

  events.forEach(event => {
    // If it's not a recurring event, just check if it falls in the range and add it.
    if (!event.recurrenceRule || event.recurrenceRule.frequency === RecurrenceFrequency.None) {
      if (event.start <= viewEnd && event.end >= viewStart) {
        allOccurrences.push(event);
      }
      return;
    }

    const { recurrenceRule, start, end } = event;
    const duration = end.getTime() - start.getTime();
    
    // If an 'until' date is specified, use it; otherwise, use the end of the current view.
    const untilDate = recurrenceRule.until ? new Date(recurrenceRule.until) : viewEnd;
    // Set untilDate to the end of the day for proper comparison
    untilDate.setHours(23, 59, 59, 999);

    let currentStart = new Date(start);

    while (currentStart <= untilDate && currentStart <= viewEnd) {
      // Add the occurrence if its start time is within the view
      if (currentStart >= viewStart) {
        const occurrenceEnd = new Date(currentStart.getTime() + duration);
        allOccurrences.push({
          ...event,
          id: `${event.id}_${currentStart.toISOString()}`, // Unique ID for the occurrence
          start: currentStart,
          end: occurrenceEnd,
        });
      }

      const nextStart = new Date(currentStart);
      switch (recurrenceRule.frequency) {
        case RecurrenceFrequency.Daily:
          nextStart.setDate(nextStart.getDate() + 1);
          break;
        case RecurrenceFrequency.Weekly:
          nextStart.setDate(nextStart.getDate() + 7);
          break;
        case RecurrenceFrequency.Monthly:
          nextStart.setMonth(nextStart.getMonth() + 1);
          break;
        default:
            // Break the loop for 'none' or unknown frequencies.
            currentStart = new Date(viewEnd.getTime() + 1); 
            continue;
      }
      
      // Safety break to prevent infinite loops if date calculation fails
      if(nextStart <= currentStart) {
          break;
      }
      currentStart = nextStart;
    }
  });

  return allOccurrences;
};
