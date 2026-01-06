
import { CalendarEvent } from '../types';
import { expandRecurringEvents } from './recurrence';

/**
 * Detects if a given event conflicts with any event in a provided list.
 * @param eventToCheck The event to check for conflicts. It can be a new event without an id.
 * @param allEvents The master list of all existing events.
 * @returns The first conflicting event found, or null if there are no conflicts.
 */
export const detectConflict = (
  eventToCheck: Omit<CalendarEvent, 'id'> & { id?: string },
  allEvents: CalendarEvent[]
): CalendarEvent | null => {
  const startOfDay = new Date(eventToCheck.start);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(eventToCheck.start);
  endOfDay.setHours(23, 59, 59, 999);

  // Get all occurrences for the day of the event we're checking
  const dailyOccurrences = expandRecurringEvents(allEvents, startOfDay, endOfDay);

  const checkStartTime = eventToCheck.start.getTime();
  const checkEndTime = eventToCheck.end.getTime();

  for (const occurrence of dailyOccurrences) {
    // If we're editing an existing event, don't compare it with itself
    if (eventToCheck.id && occurrence.id.startsWith(eventToCheck.id)) {
      continue;
    }

    const occurrenceStartTime = occurrence.start.getTime();
    const occurrenceEndTime = occurrence.end.getTime();

    // Check for overlap: (StartA < EndB) and (EndA > StartB)
    if (checkStartTime < occurrenceEndTime && checkEndTime > occurrenceStartTime) {
      return occurrence; // Found a conflict
    }
  }

  return null; // No conflicts found
};
