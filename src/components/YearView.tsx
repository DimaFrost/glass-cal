import React from 'react';
import { Droppable } from '@hello-pangea/dnd';
import { format, startOfYear, endOfYear, eachMonthOfInterval } from 'date-fns';
import { useCalendarStore } from '../store/useCalendarStore';
import { GlassCard } from './GlassCard';
import { EventChip } from './EventChip';
import { backlogEvents } from '../lib/eventQueries';
import { Event } from '../types';

interface YearViewProps {
  currentDate: Date;
  onDateClick: (date: Date) => void;
  onEditEvent: (event: Event) => void;
}

export const YearView: React.FC<YearViewProps> = ({ currentDate, onDateClick, onEditEvent }) => {
  const events = useCalendarStore((state) => state.events);
  const months = eachMonthOfInterval({
    start: startOfYear(currentDate),
    end: endOfYear(currentDate),
  });

  return (
    <div className="grid grid-cols-4 gap-4">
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
                  p-4 cursor-pointer transition-all duration-300 min-h-[150px]
                  ${snapshot.isDraggingOver ? 'bg-white/20 border-2 border-dashed border-white/40' : ''}
                  hover:bg-white/15
                `}
                onClick={() => onDateClick(month)}
              >
                <div className="text-center mb-3">
                  <h3 className="text-lg font-semibold text-white">{format(month, 'MMM')}</h3>
                  <p className="text-xs text-white/60">Month Backlog</p>
                </div>

                <div className="min-h-[100px] space-y-1">
                  {monthBacklog.map((event, index) => (
                    <EventChip
                      key={event.id}
                      event={event}
                      index={index}
                      onClick={onEditEvent}
                      className="p-2"
                    />
                  ))}

                  {monthBacklog.length === 0 && (
                    <div className="text-xs text-white/40 text-center py-4">
                      Drop year backlog items here
                    </div>
                  )}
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
