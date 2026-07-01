import { isSameDay } from 'date-fns';
import { Event, BacklogLevel } from '../types';
import { isSamePeriod } from './dates';

// Ordered from broadest to narrowest
export const BACKLOG_LEVELS: BacklogLevel[] = ['year', 'month', 'week', 'day'];

/** Events scheduled on the given day. */
export function eventsForDay(events: Event[], date: Date): Event[] {
  return events.filter(
    (event) =>
      (event.assignedDate && isSameDay(event.assignedDate, date)) ||
      (event.startTime && isSameDay(event.startTime, date))
  );
}

/** Unscheduled events sitting in the backlog of `level` for the period containing `date`. */
export function backlogEvents(events: Event[], level: BacklogLevel, date: Date): Event[] {
  return events.filter(
    (event) =>
      !event.assignedDate &&
      event.backlogLevel === level &&
      event.periodStart !== undefined &&
      isSamePeriod(level, event.periodStart, date)
  );
}

/**
 * Backlog events inherited from levels above `level` whose period contains `date`
 * (e.g. year goals cascade into every month of that year).
 */
export function inheritedBacklogEvents(
  events: Event[],
  level: BacklogLevel,
  date: Date
): Event[] {
  const higherLevels = BACKLOG_LEVELS.slice(0, BACKLOG_LEVELS.indexOf(level));
  return higherLevels.flatMap((higher) => backlogEvents(events, higher, date));
}
