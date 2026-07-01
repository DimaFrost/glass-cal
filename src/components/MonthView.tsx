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
import { GlassCard } from './GlassCard';
import { EventChip } from './EventChip';
import { useCalendarStore } from '../store/useCalendarStore';
import { eventsForDay, backlogEvents } from '../lib/eventQueries';
import { WEEK_OPTIONS } from '../lib/dates';
import { Event } from '../types';

const MAX_VISIBLE_EVENTS = 4;

interface MonthViewProps {
  currentDate: Date;
  onDateClick: (date: Date) => void;
  onEditEvent: (event: Event) => void;
}

export const MonthView: React.FC<MonthViewProps> = ({ currentDate, onDateClick, onEditEvent }) => {
  const events = useCalendarStore((state) => state.events);
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);

  const weeks = eachWeekOfInterval({ start: monthStart, end: monthEnd }, WEEK_OPTIONS);

  return (
    <div className="space-y-4 relative w-full overflow-hidden">
      {weeks.map((weekStart, weekIndex) => {
        const weekEnd = endOfWeek(weekStart, WEEK_OPTIONS);
        const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
        const weekBacklog = backlogEvents(events, 'week', weekStart);

        return (
          <div key={format(weekStart, 'yyyy-MM-dd')} className="flex gap-4 relative w-full">
            {/* Week Backlog Section */}
            <div className="w-32 flex-shrink-0">
              <Droppable droppableId={`cell-week-${format(weekStart, 'yyyy-MM-dd')}`}>
                {(provided, snapshot) => (
                  <GlassCard
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`
                      p-2 min-h-[120px] transition-all duration-200
                      ${snapshot.isDraggingOver ? 'bg-white/20 border-2 border-dashed border-white/40' : ''}
                    `}
                  >
                    <div className="text-center mb-2">
                      <h4 className="text-xs font-semibold text-white">Week {weekIndex + 1}</h4>
                      <p className="text-xs text-white/60">Backlog</p>
                    </div>

                    <div className="space-y-1">
                      {weekBacklog.map((event, index) => (
                        <EventChip key={event.id} event={event} index={index} onClick={onEditEvent} />
                      ))}

                      {weekBacklog.length === 0 && (
                        <div className="text-xs text-white/40 text-center py-2">
                          Drop items here
                        </div>
                      )}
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
                            min-h-[120px] p-2 cursor-pointer transition-all duration-200
                            ${isCurrentDay ? 'bg-blue-500/30 border-blue-400/50' : ''}
                            ${!isCurrentMonth ? 'opacity-50' : ''}
                            ${snapshot.isDraggingOver ? 'bg-white/20 border-2 border-dashed border-white/40' : ''}
                            hover:bg-white/15
                          `}
                          onClick={() => onDateClick(day)}
                        >
                          <div className="flex flex-col h-full">
                            <div
                              className={`
                                text-sm font-medium mb-1
                                ${isCurrentDay ? 'text-blue-200' : 'text-white'}
                              `}
                            >
                              {format(day, 'd')}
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
                                <div className="text-xs text-white/60">
                                  +{dayEvents.length - MAX_VISIBLE_EVENTS}
                                </div>
                              )}
                              {dayEvents.length === 0 && (
                                <div className="text-xs text-white/40 text-center py-2">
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
            </div>
          </div>
        );
      })}
    </div>
  );
};
