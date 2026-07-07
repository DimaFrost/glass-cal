import React from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { format, isToday } from 'date-fns';
import { Plus } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { useCalendarStore } from '../store/useCalendarStore';
import { eventsForDay } from '../lib/eventQueries';
import { portalWhenDragging } from '../lib/dragPortal';
import { Event } from '../types';

interface DayViewProps {
  currentDate: Date;
  onEditEvent: (event: Event) => void;
  onAddOnDay: (day: Date) => void;
}

export const DayView: React.FC<DayViewProps> = ({ currentDate, onEditEvent, onAddOnDay }) => {
  const events = useCalendarStore((state) => state.events);
  const dayEvents = eventsForDay(events, currentDate);
  const isCurrentDay = isToday(currentDate);

  return (
    <div className="max-w-6xl mx-auto">
      <Droppable droppableId={`cell-day-${format(currentDate, 'yyyy-MM-dd')}`}>
        {(provided, snapshot) => (
          <GlassCard
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              p-6 transition-all duration-200 min-h-[400px]
              ${isCurrentDay ? 'bg-blue-500/30 border-blue-400/50' : ''}
              ${snapshot.isDraggingOver ? 'bg-white/20 border-2 border-dashed border-white/40' : ''}
            `}
          >
            <div className="flex flex-col h-full">
              <div
                className={`
                  text-center mb-6 select-none
                  ${isCurrentDay ? 'text-blue-200' : 'text-white'}
                `}
              >
                <h2 className="text-xl md:text-2xl font-bold">
                  {format(currentDate, 'EEEE, MMMM d, yyyy')}
                </h2>
                <div className="flex items-center justify-center gap-2 mt-2">
                  {isCurrentDay && (
                    <span className="px-3 py-1 bg-blue-500/30 text-blue-200 text-sm rounded-full">
                      Today
                    </span>
                  )}
                  <button
                    aria-label={`Add event on ${format(currentDate, 'MMM d')}`}
                    onClick={() => onAddOnDay(currentDate)}
                    className="flex items-center gap-1.5 min-h-[40px] px-3 py-1.5 bg-white/10 hover:bg-white/20 active:bg-white/25 rounded-full text-sm text-white/80 transition-colors touch-manipulation"
                  >
                    <Plus className="w-4 h-4" />
                    Add event
                  </button>
                </div>
              </div>

              <div className="flex-1 space-y-2">
                {dayEvents.map((event, index) => (
                  <Draggable key={event.id} draggableId={event.id} index={index}>
                    {(dragProvided, dragSnapshot) =>
                      portalWhenDragging(
                        dragSnapshot.isDragging,
                        <div
                          ref={dragProvided.innerRef}
                          {...dragProvided.draggableProps}
                          {...dragProvided.dragHandleProps}
                          onClick={() => onEditEvent(event)}
                          className={`
                            p-3 bg-white/20 rounded-lg text-white cursor-grab
                            hover:bg-white/30 transition-colors
                            ${dragSnapshot.isDragging ? 'opacity-70' : ''}
                          `}
                        >
                          <div className="font-medium">{event.title}</div>
                          {event.description && (
                            <div className="text-sm text-white/70 mt-1">{event.description}</div>
                          )}
                          {event.startTime && (
                            <div className="text-xs text-white/60 mt-1">
                              {format(event.startTime, 'HH:mm')}
                              {event.endTime && ` - ${format(event.endTime, 'HH:mm')}`}
                            </div>
                          )}
                        </div>
                      )
                    }
                  </Draggable>
                ))}

                {dayEvents.length === 0 && (
                  <div className="text-center text-white/30 py-8 select-none pointer-events-none">
                    <div className="text-sm">No events scheduled</div>
                  </div>
                )}
              </div>
            </div>
            {provided.placeholder}
          </GlassCard>
        )}
      </Droppable>
    </div>
  );
};
