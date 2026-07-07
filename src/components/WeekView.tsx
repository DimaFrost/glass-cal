import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isToday } from 'date-fns';
import { Plus } from 'lucide-react';
import { useCalendarStore } from '../store/useCalendarStore';
import { GlassCard } from './GlassCard';
import { EventChip } from './EventChip';
import { eventsForDay } from '../lib/eventQueries';
import { WEEK_OPTIONS } from '../lib/dates';
import { Event } from '../types';

const MAX_VISIBLE_EVENTS = 4;

interface WeekViewProps {
  currentDate: Date;
  onDateClick: (date: Date) => void;
  onEditEvent: (event: Event) => void;
  onAddOnDay: (day: Date) => void;
}

export const WeekView: React.FC<WeekViewProps> = ({
  currentDate,
  onDateClick,
  onEditEvent,
  onAddOnDay,
}) => {
  const events = useCalendarStore((state) => state.events);
  const weekStart = startOfWeek(currentDate, WEEK_OPTIONS);
  const weekEnd = endOfWeek(currentDate, WEEK_OPTIONS);
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  return (
    // Vertical day list on phones, seven columns on desktop
    <div className="grid grid-cols-1 md:grid-cols-7 gap-2 md:gap-4">
      {days.map((day) => {
        const dayEvents = eventsForDay(events, day);
        const isCurrentDay = isToday(day);

        return (
          <Droppable key={day.toISOString()} droppableId={`cell-day-${format(day, 'yyyy-MM-dd')}`}>
            {(provided, snapshot) => (
              <GlassCard
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`
                  p-3 md:p-4 cursor-pointer transition-all duration-200
                  min-h-[72px] md:min-h-[200px] touch-manipulation
                  ${isCurrentDay ? 'bg-blue-500/30 border-blue-400/50' : ''}
                  ${snapshot.isDraggingOver ? 'bg-white/20 border-2 border-dashed border-white/40' : ''}
                  hover:bg-white/15 active:bg-white/20
                `}
                onClick={() => onDateClick(day)}
              >
                <div className="flex flex-col h-full">
                  <div
                    className={`
                      flex md:flex-col items-center justify-between md:justify-start
                      mb-2 md:mb-3 md:text-center select-none
                      ${isCurrentDay ? 'text-blue-200' : 'text-white'}
                    `}
                  >
                    <div className="flex md:flex-col items-baseline md:items-center gap-2 md:gap-0">
                      <span className="text-sm font-medium">{format(day, 'EEE')}</span>
                      <span className="text-lg font-bold">{format(day, 'd')}</span>
                    </div>
                    <button
                      aria-label={`Add event on ${format(day, 'MMM d')}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddOnDay(day);
                      }}
                      className="flex flex-shrink-0 items-center justify-center w-8 h-8 md:w-6 md:h-6 rounded-md text-white/30 hover:text-white hover:bg-white/20 active:bg-white/25 transition-colors touch-manipulation"
                    >
                      <Plus className="w-4 h-4 md:w-3.5 md:h-3.5" />
                    </button>
                  </div>

                  <div className="flex-1 space-y-1">
                    {dayEvents.slice(0, MAX_VISIBLE_EVENTS).map((event, index) => (
                      <EventChip
                        key={event.id}
                        event={event}
                        index={index}
                        onClick={onEditEvent}
                        className="p-2"
                      />
                    ))}

                    {dayEvents.length > MAX_VISIBLE_EVENTS && (
                      <div className="text-xs text-white/60 text-center select-none pointer-events-none">
                        +{dayEvents.length - MAX_VISIBLE_EVENTS} more
                      </div>
                    )}
                  </div>
                </div>
                {provided.placeholder}
              </GlassCard>
            )}
          </Droppable>
        );
      })}
    </div>
  );
};
