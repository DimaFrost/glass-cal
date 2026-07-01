export type BacklogLevel = 'year' | 'month' | 'week' | 'day';

export type ViewType = BacklogLevel;

export interface Event {
  id: string;
  title: string;
  description?: string;

  // SCHEDULING - if set, the event is scheduled on this specific day
  assignedDate?: Date;
  startTime?: Date;
  endTime?: Date;

  // HIERARCHICAL BACKLOG - if not scheduled, the event sits in a backlog
  backlogLevel?: BacklogLevel; // which backlog level this belongs to
  periodStart?: Date; // start of the year/month/week/day the backlog item is anchored to
  backlogSource?: BacklogLevel; // level the event was originally created at

  createdAt: Date;
  updatedAt: Date;
}
