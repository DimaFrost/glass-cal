import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isToday } from 'date-fns';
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
}

export const WeekView: React.FC<WeekViewProps> = ({ currentDate, onDateClick, onEditEvent }) => {
  const events = useCalendarStore((state) => state.events);
  const weekStart = startOfWeek(currentDate, WEEK_OPTIONS);
  const weekEnd = endOfWeek(currentDate, WEEK_OPTIONS);
  const days = eachDayOfInterval({ start: weekStart, end: weekEnd });

  return (
    <div className="grid grid-cols-7 gap-4">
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
                  p-4 cursor-pointer transition-all duration-200 min-h-[200px]
                  ${isCurrentDay ? 'bg-blue-500/30 border-blue-400/50' : ''}
                  ${snapshot.isDraggingOver ? 'bg-white/20 border-2 border-dashed border-white/40' : ''}
                  hover:bg-white/15
                `}
                onClick={() => onDateClick(day)}
              >
                <div className="flex flex-col h-full">
                  <div
                    className={`
                      text-center mb-3
                      ${isCurrentDay ? 'text-blue-200' : 'text-white'}
                    `}
                  >
                    <div className="text-sm font-medium">{format(day, 'EEE')}</div>
                    <div className="text-lg font-bold">{format(day, 'd')}</div>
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
                      <div className="text-xs text-white/60 text-center">
                        +{dayEvents.length - MAX_VISIBLE_EVENTS} more
                      </div>
                    )}

                    {dayEvents.length === 0 && (
                      <div className="text-xs text-white/40 text-center py-4">
                        Drop events here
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
