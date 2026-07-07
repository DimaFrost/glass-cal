import {
  startOfYear,
  startOfMonth,
  startOfWeek,
  startOfDay,
  isSameYear,
  isSameMonth,
  isSameWeek,
  isSameDay,
} from 'date-fns';
import { BacklogLevel } from '../types';

// Weeks start on Monday everywhere in the app
export const WEEK_OPTIONS = { weekStartsOn: 1 } as const;

export function periodStartOf(level: BacklogLevel, date: Date): Date {
  switch (level) {
    case 'year':
      return startOfYear(date);
    case 'month':
      return startOfMonth(date);
    case 'week':
      return startOfWeek(date, WEEK_OPTIONS);
    case 'day':
      return startOfDay(date);
  }
}

export function isSamePeriod(level: BacklogLevel, a: Date, b: Date): boolean {
  switch (level) {
    case 'year':
      return isSameYear(a, b);
    case 'month':
      return isSameMonth(a, b);
    case 'week':
      return isSameWeek(a, b, WEEK_OPTIONS);
    case 'day':
      return isSameDay(a, b);
  }
}
