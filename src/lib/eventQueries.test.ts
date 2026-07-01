import { describe, it, expect } from 'vitest';
import { Event } from '../types';
import { periodStartOf, isSamePeriod } from './dates';
import { eventsForDay, backlogEvents, inheritedBacklogEvents } from './eventQueries';

let counter = 0;
function makeEvent(overrides: Partial<Event>): Event {
  const now = new Date('2026-07-01T10:00:00');
  return {
    id: `event-${counter++}`,
    title: 'Test event',
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

describe('periodStartOf', () => {
  it('anchors weeks to Monday', () => {
    // 2026-07-01 is a Wednesday; the week starts Monday 2026-06-29
    expect(periodStartOf('week', new Date('2026-07-01T15:30:00'))).toEqual(
      new Date('2026-06-29T00:00:00')
    );
  });

  it('anchors months and years to their first day', () => {
    expect(periodStartOf('month', new Date('2026-07-15T12:00:00'))).toEqual(
      new Date('2026-07-01T00:00:00')
    );
    expect(periodStartOf('year', new Date('2026-07-15T12:00:00'))).toEqual(
      new Date('2026-01-01T00:00:00')
    );
  });
});

describe('isSamePeriod', () => {
  it('treats Sunday as part of the Monday-started week', () => {
    const monday = new Date('2026-06-29T00:00:00');
    const sunday = new Date('2026-07-05T23:00:00');
    const nextMonday = new Date('2026-07-06T00:00:00');
    expect(isSamePeriod('week', monday, sunday)).toBe(true);
    expect(isSamePeriod('week', monday, nextMonday)).toBe(false);
  });
});

describe('eventsForDay', () => {
  it('returns events assigned to the day and excludes others', () => {
    const onDay = makeEvent({ assignedDate: new Date('2026-07-01T00:00:00') });
    const otherDay = makeEvent({ assignedDate: new Date('2026-07-02T00:00:00') });
    const backlog = makeEvent({ backlogLevel: 'week', periodStart: new Date('2026-06-29') });

    const result = eventsForDay([onDay, otherDay, backlog], new Date('2026-07-01T18:00:00'));
    expect(result).toEqual([onDay]);
  });
});

describe('backlogEvents', () => {
  it('filters by level and period, excluding scheduled events', () => {
    const julyItem = makeEvent({
      backlogLevel: 'month',
      periodStart: new Date('2026-07-01T00:00:00'),
    });
    const augustItem = makeEvent({
      backlogLevel: 'month',
      periodStart: new Date('2026-08-01T00:00:00'),
    });
    const scheduled = makeEvent({
      backlogLevel: 'month',
      periodStart: new Date('2026-07-01T00:00:00'),
      assignedDate: new Date('2026-07-10T00:00:00'),
    });
    const weekItem = makeEvent({
      backlogLevel: 'week',
      periodStart: new Date('2026-06-29T00:00:00'),
    });

    const result = backlogEvents(
      [julyItem, augustItem, scheduled, weekItem],
      'month',
      new Date('2026-07-20T00:00:00')
    );
    expect(result).toEqual([julyItem]);
  });
});

describe('inheritedBacklogEvents', () => {
  const yearGoal = makeEvent({
    backlogLevel: 'year',
    periodStart: new Date('2026-01-01T00:00:00'),
  });
  const monthGoal = makeEvent({
    backlogLevel: 'month',
    periodStart: new Date('2026-07-01T00:00:00'),
  });
  const weekTask = makeEvent({
    backlogLevel: 'week',
    periodStart: new Date('2026-06-29T00:00:00'),
  });
  const all = [yearGoal, monthGoal, weekTask];

  it('cascades year and month items into a day within their periods', () => {
    const result = inheritedBacklogEvents(all, 'day', new Date('2026-07-01T00:00:00'));
    expect(result).toEqual([yearGoal, monthGoal, weekTask]);
  });

  it('cascades only containing periods', () => {
    // A day in August: July month goal and the late-June week no longer apply
    const result = inheritedBacklogEvents(all, 'day', new Date('2026-08-10T00:00:00'));
    expect(result).toEqual([yearGoal]);
  });

  it('does not cascade into a different year', () => {
    const result = inheritedBacklogEvents(all, 'month', new Date('2027-07-01T00:00:00'));
    expect(result).toEqual([]);
  });

  it('returns nothing at the top level', () => {
    expect(inheritedBacklogEvents(all, 'year', new Date('2026-07-01T00:00:00'))).toEqual([]);
  });
});
