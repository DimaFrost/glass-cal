import React from 'react';
import { Event } from '../types';
import { GlassCard } from './GlassCard';
import { Clock, Calendar, Pencil, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

interface EventCardProps {
  event: Event;
  onEdit?: (event: Event) => void;
  onDelete?: (event: Event) => void;
  isDragging?: boolean;
  /** Rendered in a lower-level backlog than its own (cascaded from above) */
  inherited?: boolean;
}

export const EventCard: React.FC<EventCardProps> = ({
  event,
  onEdit,
  onDelete,
  isDragging = false,
  inherited = false,
}) => {
  const isScheduled = Boolean(event.assignedDate);

  const getEventTime = () => {
    if (event.startTime) return format(event.startTime, 'HH:mm');
    if (isScheduled) return 'All day';
    return 'Backlog';
  };

  const getLevelLabel = () => {
    if (isScheduled) return 'Scheduled';
    return event.backlogLevel ?? 'Backlog';
  };

  const getLevelColor = () => {
    if (isScheduled) return 'border-emerald-400/50 bg-emerald-500/10';
    switch (event.backlogLevel) {
      case 'year':
        return 'border-blue-400/50 bg-blue-500/10';
      case 'month':
        return 'border-green-400/50 bg-green-500/10';
      case 'week':
        return 'border-yellow-400/50 bg-yellow-500/10';
      case 'day':
        return 'border-purple-400/50 bg-purple-500/10';
      default:
        return 'border-gray-400/50 bg-gray-500/10';
    }
  };

  return (
    <GlassCard
      className={`p-3 mb-2 border-l-4 ${getLevelColor()} ${isDragging ? 'opacity-50' : ''} ${
        inherited ? 'opacity-60' : ''
      }`}
      isDragging={isDragging}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            {event.startTime ? <Clock className="w-4 h-4" /> : <Calendar className="w-4 h-4" />}
            <h3 className="font-medium text-white text-sm truncate">{event.title}</h3>
          </div>

          {event.description && (
            <p className="text-white/70 text-xs mb-2 line-clamp-2">{event.description}</p>
          )}

          <div className="flex items-center gap-2 text-xs text-white/60">
            <span className="px-2 py-1 bg-white/10 rounded-full">{getLevelLabel()}</span>
            <span>{getEventTime()}</span>
            {event.assignedDate && (
              <span className="text-emerald-400">{format(event.assignedDate, 'MMM d')}</span>
            )}
            {!isScheduled &&
              event.backlogSource &&
              event.backlogSource !== event.backlogLevel && (
                <span className="text-white/40">(from {event.backlogSource})</span>
              )}
          </div>
        </div>

        <div className="flex items-center gap-1 ml-2">
          {onEdit && (
            <button
              aria-label="Edit event"
              onClick={(e) => {
                e.stopPropagation();
                onEdit(event);
              }}
              className="flex items-center justify-center w-8 h-8 hover:bg-white/20 active:bg-white/25 rounded-md transition-colors touch-manipulation"
            >
              <Pencil className="w-3.5 h-3.5 text-white/60" />
            </button>
          )}
          {onDelete && (
            <button
              aria-label="Delete event"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(event);
              }}
              className="flex items-center justify-center w-8 h-8 hover:bg-red-500/30 active:bg-red-500/40 rounded-md transition-colors touch-manipulation"
            >
              <Trash2 className="w-3.5 h-3.5 text-white/60" />
            </button>
          )}
        </div>
      </div>
    </GlassCard>
  );
};
