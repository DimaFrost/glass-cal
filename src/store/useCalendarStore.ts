import { create } from 'zustand';
import { persist, PersistStorage } from 'zustand/middleware';
import { addDays, addMonths, addWeeks, addYears, isValid, startOfDay } from 'date-fns';
import { Event, BacklogLevel, ViewType } from '../types';
import { periodStartOf } from '../lib/dates';

interface CalendarState {
  events: Event[];
  viewType: ViewType;
  selectedDate: Date;

  addEvent: (data: {
    title: string;
    description?: string;
    level: BacklogLevel;
    date: Date;
  }) => void;
  addScheduledEvent: (data: {
    title: string;
    description?: string;
    date: Date;
    startTime?: Date;
    endTime?: Date;
  }) => void;
  updateEvent: (
    id: string,
    updates: Partial<Omit<Event, 'id' | 'createdAt' | 'updatedAt'>>
  ) => void;
  deleteEvent: (id: string) => void;
  assignEventToDay: (id: string, date: Date) => void;
  moveEventToBacklog: (id: string, level: BacklogLevel, date: Date) => void;
  setViewType: (viewType: ViewType) => void;
  setSelectedDate: (date: Date) => void;
  navigatePrevious: () => void;
  navigateNext: () => void;
}

function createId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

const STEP_BY_VIEW: Record<ViewType, (date: Date, amount: number) => Date> = {
  year: addYears,
  month: addMonths,
  week: addWeeks,
  day: addDays,
};

type PersistedState = Pick<CalendarState, 'events'>;

const DATE_KEYS = new Set([
  'assignedDate',
  'startTime',
  'endTime',
  'periodStart',
  'createdAt',
  'updatedAt',
]);

// JSON storage that revives ISO strings back into Date objects on load
const storage: PersistStorage<PersistedState> = {
  getItem: (name) => {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(name);
    if (!raw) return null;
    return JSON.parse(raw, (key, value) =>
      DATE_KEYS.has(key) && typeof value === 'string' ? new Date(value) : value
    );
  },
  setItem: (name, value) => {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(name, JSON.stringify(value));
  },
  removeItem: (name) => {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(name);
  },
};

export const useCalendarStore = create<CalendarState>()(
  persist(
    (set) => ({
      events: [],
      viewType: 'month',
      selectedDate: new Date(),

      addEvent: ({ title, description, level, date }) => {
        const now = new Date();
        const newEvent: Event = {
          id: createId(),
          title,
          description,
          backlogLevel: level,
          backlogSource: level,
          periodStart: periodStartOf(level, date),
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ events: [...state.events, newEvent] }));
      },

      addScheduledEvent: ({ title, description, date, startTime, endTime }) => {
        if (!isValid(date)) return;
        const now = new Date();
        const newEvent: Event = {
          id: createId(),
          title,
          description,
          assignedDate: startOfDay(date),
          startTime,
          endTime,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ events: [...state.events, newEvent] }));
      },

      updateEvent: (id, updates) => {
        set((state) => ({
          events: state.events.map((event) =>
            event.id === id ? { ...event, ...updates, updatedAt: new Date() } : event
          ),
        }));
      },

      deleteEvent: (id) => {
        set((state) => ({
          events: state.events.filter((event) => event.id !== id),
        }));
      },

      assignEventToDay: (id, date) => {
        if (!isValid(date)) return;
        set((state) => ({
          events: state.events.map((event) =>
            event.id === id
              ? {
                  ...event,
                  assignedDate: startOfDay(date),
                  backlogLevel: undefined,
                  periodStart: undefined,
                  updatedAt: new Date(),
                }
              : event
          ),
        }));
      },

      moveEventToBacklog: (id, level, date) => {
        if (!isValid(date)) return;
        set((state) => ({
          events: state.events.map((event) =>
            event.id === id
              ? {
                  ...event,
                  backlogLevel: level,
                  periodStart: periodStartOf(level, date),
                  assignedDate: undefined,
                  // backlog items are untimed by definition
                  startTime: undefined,
                  endTime: undefined,
                  updatedAt: new Date(),
                }
              : event
          ),
        }));
      },

      setViewType: (viewType) => set({ viewType }),

      setSelectedDate: (date) => set({ selectedDate: date }),

      navigatePrevious: () =>
        set((state) => ({
          selectedDate: STEP_BY_VIEW[state.viewType](state.selectedDate, -1),
        })),

      navigateNext: () =>
        set((state) => ({
          selectedDate: STEP_BY_VIEW[state.viewType](state.selectedDate, 1),
        })),
    }),
    {
      name: 'glass-cal',
      storage,
      partialize: (state) => ({ events: state.events }),
    }
  )
);
