
import { GoogleGenAI, Type } from "@google/genai";
import { CalendarEvent, Category, RecurrenceFrequency } from '../types';

export const parseEventWithGemini = async (text: string): Promise<Omit<CalendarEvent, 'id'> | null> => {
  if (!process.env.API_KEY) {
    console.error("API_KEY environment variable not set.");
    throw new Error("API Key is missing.");
  }
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const today = new Date().toISOString();

  const systemInstruction = `You are an intelligent calendar assistant. Your task is to parse user input and convert it into a structured calendar event in JSON format.
  The current date is ${today}. Use this for resolving relative dates like 'tomorrow' or 'next Friday'.
  Accurately determine the full date and time for the event. The start and end times must be in ISO 8601 format.
  If an end time is not specified, assume the event is 1 hour long. If a start time is not specified for a specific day, assume 9:00 AM.
  Categorize the event based on its title and description into one of the following categories: ${Object.values(Category).join(', ')}.
  Detect requests for reminders, like 'remind me 15 minutes before', and set the 'reminderMinutes' field accordingly. If no reminder is specified, omit the field.
  Also, detect recurrence rules. Examples: 'every day', 'weekly on Tuesdays', 'monthly'. If an end date for the recurrence is provided (e.g., 'until December'), capture it. If not, don't set an 'until' date. The default frequency is 'none'. The 'until' date should be in 'YYYY-MM-DD' format.
  If the input is not a clear event, respond with an empty JSON object.`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      title: { type: Type.STRING, description: 'The title of the event.' },
      start: { type: Type.STRING, description: 'The start date and time in ISO 8601 format for the first occurrence.' },
      end: { type: Type.STRING, description: 'The end date and time in ISO 8601 format for the first occurrence.' },
      category: {
        type: Type.STRING,
        enum: Object.values(Category),
        description: 'The category of the event.',
      },
      description: { type: Type.STRING, description: 'A brief description of the event (optional).' },
      reminderMinutes: { type: Type.NUMBER, description: 'Number of minutes before the event to send a reminder.' },
      recurrenceRule: {
        type: Type.OBJECT,
        description: 'The recurrence rule for the event.',
        properties: {
            frequency: {
                type: Type.STRING,
                enum: Object.values(RecurrenceFrequency),
                description: 'The frequency of recurrence.'
            },
            until: {
                type: Type.STRING,
                description: "The end date for the recurrence in 'YYYY-MM-DD' format."
            }
        }
      }
    },
    required: ['title', 'start', 'end', 'category'],
  };

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: text,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema,
        temperature: 0,
      },
    });

    const jsonString = response.text.trim();
    if (!jsonString || jsonString === '{}') {
        return null;
    }

    const parsedData = JSON.parse(jsonString);

    // Basic validation
    if (!parsedData.title || !parsedData.start || !parsedData.end || !parsedData.category) {
        return null;
    }

    const event: Omit<CalendarEvent, 'id'> = {
      title: parsedData.title,
      start: new Date(parsedData.start),
      end: new Date(parsedData.end),
      category: parsedData.category as Category,
      description: parsedData.description || '',
      reminderMinutes: parsedData.reminderMinutes,
      recurrenceRule: parsedData.recurrenceRule?.frequency !== RecurrenceFrequency.None ? parsedData.recurrenceRule : undefined,
    };
    
    // Final check for valid dates
    if (isNaN(event.start.getTime()) || isNaN(event.end.getTime())) {
      return null;
    }

    return event;

  } catch (error) {
    console.error("Error parsing event with Gemini:", error);
    return null;
  }
};
