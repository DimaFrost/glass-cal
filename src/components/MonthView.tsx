import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  endOfWeek,
  eachWeekOfInterval,
} from 'date-fns';
import { Plus } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { EventChip } from './EventChip';
import { useCalendarStore } from '../store/useCalendarStore';
import { eventsForDay, backlogEvents } from '../lib/eventQueries';
import { WEEK_OPTIONS } from '../lib/dates';
import { Event } from '../types';

const MAX_VISIBLE_EVENTS = 3;
const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

interface MonthViewProps {
  currentDate: Date;
  onDateClick: (date: Date) => void;
  onEditEvent: (event: Event) => void;
  onAddOnDay: (day: Date) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({
  currentDate,
  onDateClick,
  onEditEvent,
  onAddOnDay,
}) => {
  const events = useCalendarStore((state) => state.events);
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);

  const weeks = eachWeekOfInterval({ start: monthStart, end: monthEnd }, WEEK_OPTIONS);

  return (
    <div className="space-y-4 relative w-full overflow-hidden">
      {/* Weekday header (desktop layout only — days stack differently on mobile) */}
      <div className="hidden md:flex gap-4">
        <div className="w-32 flex-shrink-0" />
        <div className="flex-1 grid grid-cols-7 gap-1">
          {WEEKDAY_LABELS.map((label) => (
            <div key={label} className="text-center text-xs font-medium text-white/50 select-none">
              {label}
            </div>
          ))}
        </div>
      </div>

      {weeks.map((weekStart, weekIndex) => {
        const weekEnd = endOfWeek(weekStart, WEEK_OPTIONS);
        const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
        const weekBacklog = backlogEvents(events, 'week', weekStart);

        return (
          <div
            key={format(weekStart, 'yyyy-MM-dd')}
            className="flex flex-col md:flex-row gap-2 md:gap-4 relative w-full"
          >
            {/* Week Backlog — slim strip above the week on mobile, column on desktop */}
            <div className="w-full md:w-32 flex-shrink-0">
              <Droppable droppableId={`cell-week-${format(weekStart, 'yyyy-MM-dd')}`}>
                {(provided, snapshot) => (
                  <GlassCard
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`
                      p-2 min-h-[48px] md:min-h-[120px] transition-all duration-200
                      ${snapshot.isDraggingOver ? 'bg-white/20 border-2 border-dashed border-white/40' : ''}
                    `}
                  >
                    <div className="text-center mb-1 md:mb-2 select-none pointer-events-none">
                      <h4 className="text-xs font-semibold text-white/70">
                        Week {weekIndex + 1} backlog
                      </h4>
                    </div>

                    <div className="flex md:block flex-wrap gap-1 md:space-y-1">
                      {weekBacklog.map((event, index) => (
                        <EventChip key={event.id} event={event} index={index} onClick={onEditEvent} />
                      ))}
                    </div>
                    {provided.placeholder}
                  </GlassCard>
                )}
              </Droppable>
            </div>

            {/* Week Days */}
            <div className="flex-1 w-full">
              <div className="grid grid-cols-7 gap-1 w-full">
                {weekDays.map((day) => {
                  const dayEvents = eventsForDay(events, day);
                  const isCurrentDay = isToday(day);
                  const isCurrentMonth = isSameMonth(day, currentDate);

                  return (
                    <Droppable key={day.toISOString()} droppableId={`cell-day-${format(day, 'yyyy-MM-dd')}`}>
                      {(provided, snapshot) => (
                        <GlassCard
                          ref={provided.innerRef}
                          {...provided.droppableProps}
                          className={`
                            min-h-[96px] md:min-h-[120px] p-1.5 md:p-2 cursor-pointer
                            transition-all duration-200 touch-manipulation
                            ${isCurrentDay ? 'bg-blue-500/30 border-blue-400/50' : ''}
                            ${!isCurrentMonth ? 'opacity-50' : ''}
                            ${snapshot.isDraggingOver ? 'bg-white/20 border-2 border-dashed border-white/40' : ''}
                            hover:bg-white/15 active:bg-white/20
                          `}
                          onClick={() => onDateClick(day)}
                        >
                          <div className="flex flex-col h-full">
                            <div className="flex items-center justify-between mb-1">
                              <span
                                className={`
                                  text-sm font-medium select-none
                                  ${isCurrentDay ? 'text-blue-200' : 'text-white'}
                                `}
                              >
                                {format(day, 'd')}
                              </span>
                              <button
                                aria-label={`Add event on ${format(day, 'MMM d')}`}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onAddOnDay(day);
                                }}
                                className="hidden sm:flex flex-shrink-0 items-center justify-center w-6 h-6 rounded-md text-white/30 hover:text-white hover:bg-white/20 active:bg-white/25 transition-colors touch-manipulation"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <div className="flex-1 space-y-1">
                              {dayEvents.slice(0, MAX_VISIBLE_EVENTS).map((event, index) => (
                                <EventChip
                                  key={event.id}
                                  event={event}
                                  index={index}
                                  onClick={onEditEvent}
                                />
                              ))}
                              {dayEvents.length > MAX_VISIBLE_EVENTS && (
                                <div className="text-xs text-white/60 select-none pointer-events-none">
                                  +{dayEvents.length - MAX_VISIBLE_EVENTS}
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
            </div>
          </div>
        );
      })}
    </div>
  );
};
