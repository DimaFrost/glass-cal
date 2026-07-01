import { describe, it, expect, beforeEach } from 'vitest';
import { useCalendarStore } from './useCalendarStore';

function getState() {
  return useCalendarStore.getState();
}

beforeEach(() => {
  useCalendarStore.setState({
    events: [],
    viewType: 'month',
    selectedDate: new Date('2026-07-01T00:00:00'),
  });
});

describe('addEvent', () => {
  it('anchors the event to the period containing the given date', () => {
    getState().addEvent({
      title: 'Weekly task',
      level: 'week',
      date: new Date('2026-07-01T15:00:00'), // Wednesday
    });

    const [event] = getState().events;
    expect(event.backlogLevel).toBe('week');
    expect(event.backlogSource).toBe('week');
    expect(event.periodStart).toEqual(new Date('2026-06-29T00:00:00')); // Monday
  });
});

describe('assignEventToDay', () => {
  it('schedules the event and clears its backlog placement', () => {
    getState().addEvent({ title: 'Task', level: 'month', date: new Date('2026-07-01') });
    const id = getState().events[0].id;

    getState().assignEventToDay(id, new Date('2026-07-10T14:00:00'));

    const event = getState().events[0];
    expect(event.assignedDate).toEqual(new Date('2026-07-10T00:00:00'));
    expect(event.backlogLevel).toBeUndefined();
    expect(event.periodStart).toBeUndefined();
  });

  it('ignores invalid dates', () => {
    getState().addEvent({ title: 'Task', level: 'month', date: new Date('2026-07-01') });
    const id = getState().events[0].id;

    getState().assignEventToDay(id, new Date('nonsense'));

    const event = getState().events[0];
    expect(event.assignedDate).toBeUndefined();
    expect(event.backlogLevel).toBe('month');
  });
});

describe('moveEventToBacklog', () => {
  it('re-anchors to the new period and unschedules', () => {
    getState().addEvent({ title: 'Task', level: 'month', date: new Date('2026-07-01') });
    const id = getState().events[0].id;
    getState().assignEventToDay(id, new Date('2026-07-10'));

    getState().moveEventToBacklog(id, 'week', new Date('2026-07-15')); // Wednesday

    const event = getState().events[0];
    expect(event.backlogLevel).toBe('week');
    expect(event.periodStart).toEqual(new Date('2026-07-13T00:00:00')); // Monday
    expect(event.assignedDate).toBeUndefined();
    // original creation level is preserved
    expect(event.backlogSource).toBe('month');
  });

  it('clears times when moving back to a backlog', () => {
    getState().addEvent({ title: 'Task', level: 'day', date: new Date('2026-07-01') });
    const id = getState().events[0].id;
    getState().assignEventToDay(id, new Date('2026-07-10'));
    getState().updateEvent(id, { startTime: new Date('2026-07-10T09:00:00') });

    getState().moveEventToBacklog(id, 'day', new Date('2026-07-11'));

    const event = getState().events[0];
    expect(event.startTime).toBeUndefined();
    expect(event.endTime).toBeUndefined();
  });

  it('ignores invalid dates', () => {
    getState().addEvent({ title: 'Task', level: 'month', date: new Date('2026-07-01') });
    const id = getState().events[0].id;

    getState().moveEventToBacklog(id, 'week', new Date('nonsense'));

    const event = getState().events[0];
    expect(event.backlogLevel).toBe('month');
  });
});

describe('deleteEvent', () => {
  it('removes the event', () => {
    getState().addEvent({ title: 'Task', level: 'day', date: new Date('2026-07-01') });
    const id = getState().events[0].id;

    getState().deleteEvent(id);

    expect(getState().events).toEqual([]);
  });
});

describe('navigation', () => {
  it('steps by the current view granularity', () => {
    useCalendarStore.setState({ viewType: 'week' });
    getState().navigateNext();
    expect(getState().selectedDate).toEqual(new Date('2026-07-08T00:00:00'));

    useCalendarStore.setState({ viewType: 'year', selectedDate: new Date('2026-07-01') });
    getState().navigatePrevious();
    expect(getState().selectedDate).toEqual(new Date('2025-07-01T00:00:00'));
  });
});
