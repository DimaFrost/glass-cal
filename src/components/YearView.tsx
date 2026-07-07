import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { format, startOfYear, endOfYear, eachMonthOfInterval } from 'date-fns';
import { Plus } from 'lucide-react';
import { useCalendarStore } from '../store/useCalendarStore';
import { GlassCard } from './GlassCard';
import { EventChip } from './EventChip';
import { backlogEvents } from '../lib/eventQueries';
import { Event } from '../types';

interface YearViewProps {
  currentDate: Date;
  onDateClick: (date: Date) => void;
  onEditEvent: (event: Event) => void;
  onAddEvent: (month: Date) => void;
}

export const YearView: React.FC<YearViewProps> = ({
  currentDate,
  onDateClick,
  onEditEvent,
  onAddEvent,
}) => {
  const events = useCalendarStore((state) => state.events);
  const months = eachMonthOfInterval({
    start: startOfYear(currentDate),
    end: endOfYear(currentDate),
  });

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
      {months.map((month) => {
        // Month cards show month-level items; year-level items live in the sidebar
        const monthBacklog = backlogEvents(events, 'month', month);
        return (
          <Droppable
            key={format(month, 'yyyy-MM')}
            droppableId={`cell-month-${format(month, 'yyyy-MM-dd')}`}
          >
            {(provided, snapshot) => (
              <GlassCard
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`
                  p-3 md:p-4 cursor-pointer transition-all duration-300
                  min-h-[120px] md:min-h-[150px] touch-manipulation
                  ${snapshot.isDraggingOver ? 'bg-white/20 border-2 border-dashed border-white/40' : ''}
                  hover:bg-white/15 active:bg-white/20
                `}
                onClick={() => onDateClick(month)}
              >
                <div className="flex items-center justify-between mb-2 md:mb-3">
                  <h3 className="text-base md:text-lg font-semibold text-white select-none">
                    {format(month, 'MMM')}
                  </h3>
                  <button
                    aria-label={`Add ${format(month, 'MMMM')} backlog item`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onAddEvent(month);
                    }}
                    className="flex flex-shrink-0 items-center justify-center w-7 h-7 rounded-md text-white/30 hover:text-white hover:bg-white/20 active:bg-white/25 transition-colors touch-manipulation"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-1">
                  {monthBacklog.map((event, index) => (
                    <EventChip
                      key={event.id}
                      event={event}
                      index={index}
                      onClick={onEditEvent}
                      className="p-2"
                    />
                  ))}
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
