import React from 'react';
import { Droppable, Draggable } from '@hello-pangea/dnd';
import { Event, BacklogLevel } from '../types';
import { EventCard } from './EventCard';
import { Plus, Calendar } from 'lucide-react';
import { portalWhenDragging } from '../lib/dragPortal';

interface BacklogSidebarProps {
  level: BacklogLevel;
  title: string;
  events: Event[];
  /** Items cascaded down from higher backlog levels (shown dimmed, still draggable) */
  inheritedEvents: Event[];
  onAddEvent: (level: BacklogLevel) => void;
  onEditEvent: (event: Event) => void;
  onDeleteEvent: (event: Event) => void;
}

export const BacklogSidebar: React.FC<BacklogSidebarProps> = ({
  level,
  title,
  events,
  inheritedEvents,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
}) => {
  const renderDraggableCard = (event: Event, index: number, inherited: boolean) => (
    <Draggable key={event.id} draggableId={event.id} index={index}>
      {(provided, snapshot) =>
        portalWhenDragging(
          snapshot.isDragging,
          <div ref={provided.innerRef} {...provided.draggableProps} {...provided.dragHandleProps}>
            <EventCard
              event={event}
              onEdit={onEditEvent}
              onDelete={onDeleteEvent}
              isDragging={snapshot.isDragging}
              inherited={inherited}
            />
          </div>
        )
      }
    </Draggable>
  );

  return (
    <div
      className="w-full lg:w-80 bg-white/5 rounded-xl border border-white/20 p-4"
      style={{
        backdropFilter: 'blur(12px)',
        WebkitBackdropFilter: 'blur(12px)',
      }}
    >
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-white">{title}</h2>
        <button
          aria-label={`Add ${level} backlog item`}
          onClick={() => onAddEvent(level)}
          className="flex items-center justify-center min-h-[44px] min-w-[44px] bg-white/10 hover:bg-white/20 active:bg-white/25 rounded-lg transition-colors touch-manipulation"
        >
          <Plus className="w-5 h-5 text-white" />
        </button>
      </div>

      <Droppable droppableId={`sidebar-${level}`}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`
              min-h-[140px] lg:min-h-[300px] p-3 rounded-lg transition-colors
              ${snapshot.isDraggingOver
                ? 'bg-white/20 border-2 border-dashed border-white/40'
                : 'bg-white/5'
              }
            `}
          >
            {events.length === 0 && inheritedEvents.length === 0 ? (
              <div className="text-center text-white/30 py-8 pointer-events-none select-none">
                <Calendar className="w-6 h-6 mx-auto mb-2 opacity-40" />
                <p className="text-xs">Nothing here yet — tap + to add</p>
              </div>
            ) : (
              <>
                {events.map((event, index) => renderDraggableCard(event, index, false))}

                {inheritedEvents.length > 0 && (
                  <>
                    <div className="my-3 flex items-center gap-2 text-xs text-white/40">
                      <div className="h-px flex-1 bg-white/20" />
                      From higher levels
                      <div className="h-px flex-1 bg-white/20" />
                    </div>
                    {inheritedEvents.map((event, index) =>
                      renderDraggableCard(event, events.length + index, true)
                    )}
                  </>
                )}
              </>
            )}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  );
};
