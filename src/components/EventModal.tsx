import React, { useEffect, useState } from 'react';
import { format, set, startOfDay } from 'date-fns';
import { X } from 'lucide-react';
import { Event } from '../types';

export interface EventFormValues {
  title: string;
  description?: string;
  startTime?: Date;
  endTime?: Date;
}

interface EventModalProps {
  heading: string;
  event?: Event;
  /** Day the event is (or will be) scheduled on; enables the time fields */
  scheduledDay?: Date;
  onSave: (values: EventFormValues) => void;
  onDelete?: () => void;
  onClose: () => void;
}

function timeOnDay(day: Date, hhmm: string): Date {
  const [hours, minutes] = hhmm.split(':').map(Number);
  return set(startOfDay(day), { hours, minutes });
}

export const EventModal: React.FC<EventModalProps> = ({
  heading,
  event,
  scheduledDay: scheduledDayProp,
  onSave,
  onDelete,
  onClose,
}) => {
  const [title, setTitle] = useState(event?.title ?? '');
  const [description, setDescription] = useState(event?.description ?? '');
  const [start, setStart] = useState(event?.startTime ? format(event.startTime, 'HH:mm') : '');
  const [end, setEnd] = useState(event?.endTime ? format(event.endTime, 'HH:mm') : '');

  // Time inputs only make sense once the event is scheduled on a day
  const scheduledDay = scheduledDayProp ?? event?.assignedDate;

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({
      title: title.trim(),
      description: description.trim() || undefined,
      startTime: scheduledDay && start ? timeOnDay(scheduledDay, start) : undefined,
      endTime: scheduledDay && start && end ? timeOnDay(scheduledDay, end) : undefined,
    });
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4"
      style={{ backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-xl border border-white/20 bg-slate-900/90 p-6 shadow-2xl"
        style={{ backdropFilter: 'blur(12px)', WebkitBackdropFilter: 'blur(12px)' }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label={heading}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-white">{heading}</h2>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-2 transition-colors hover:bg-white/20"
          >
            <X className="h-4 w-4 text-white" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="event-title" className="mb-1 block text-sm text-white/70">
              Title
            </label>
            <input
              id="event-title"
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white placeholder-white/40 focus:border-white/40 focus:outline-none"
              placeholder="What needs to happen?"
            />
          </div>

          <div>
            <label htmlFor="event-description" className="mb-1 block text-sm text-white/70">
              Description
            </label>
            <textarea
              id="event-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              className="w-full resize-none rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white placeholder-white/40 focus:border-white/40 focus:outline-none"
              placeholder="Optional details"
            />
          </div>

          {scheduledDay && (
            <div className="flex gap-4">
              <div className="flex-1">
                <label htmlFor="event-start" className="mb-1 block text-sm text-white/70">
                  Start time
                </label>
                <input
                  id="event-start"
                  type="time"
                  value={start}
                  onChange={(e) => setStart(e.target.value)}
                  className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white focus:border-white/40 focus:outline-none"
                />
              </div>
              <div className="flex-1">
                <label htmlFor="event-end" className="mb-1 block text-sm text-white/70">
                  End time
                </label>
                <input
                  id="event-end"
                  type="time"
                  value={end}
                  onChange={(e) => setEnd(e.target.value)}
                  className="w-full rounded-lg border border-white/20 bg-white/10 px-3 py-2 text-white focus:border-white/40 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            {onDelete ? (
              <button
                type="button"
                onClick={onDelete}
                className="rounded-lg px-3 py-2 text-sm text-red-300 transition-colors hover:bg-red-500/20"
              >
                Delete
              </button>
            ) : (
              <span />
            )}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-4 py-2 text-sm text-white/70 transition-colors hover:bg-white/10"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!title.trim()}
                className="rounded-lg bg-white/20 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-white/30 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
