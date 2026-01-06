
export enum RecurrenceFrequency {
  None = 'none',
  Daily = 'daily',
  Weekly = 'weekly',
  Monthly = 'monthly',
}

export interface RecurrenceRule {
  frequency: RecurrenceFrequency;
  until?: string; // ISO Date string: YYYY-MM-DD
}

export enum Category {
  Work = 'Work',
  Personal = 'Personal',
  Meeting = 'Meeting',
  Task = 'Task',
  Reminder = 'Reminder',
  Health = 'Health'
}

export interface CalendarEvent {
  id: string;
  title: string;
  start: Date;
  end: Date;
  category: Category;
  description?: string;
  recurrenceRule?: RecurrenceRule;
  reminderMinutes?: number;
}
