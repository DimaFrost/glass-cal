import React from 'react';
import { Draggable } from '@hello-pangea/dnd';
import { Event } from '../types';
import { portalWhenDragging } from '../lib/dragPortal';

interface EventChipProps {
  event: Event;
  index: number;
  onClick?: (event: Event) => void;
  className?: string;
}

// Small draggable event label used inside calendar cells
export const EventChip: React.FC<EventChipProps> = ({ event, index, onClick, className = '' }) => (
  <Draggable draggableId={event.id} index={index}>
    {(provided, snapshot) =>
      portalWhenDragging(
        snapshot.isDragging,
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          onClick={(e) => {
            e.stopPropagation();
            onClick?.(event);
          }}
          title={event.title}
          className={`
            text-xs px-2 py-1.5 min-h-[28px] bg-white/20 rounded text-white truncate
            cursor-grab select-none touch-manipulation
            hover:bg-white/30 active:bg-white/30 transition-colors
            ${snapshot.isDragging ? 'opacity-70' : ''}
            ${className}
          `}
        >
          {event.title}
        </div>
      )
    }
  </Draggable>
);
