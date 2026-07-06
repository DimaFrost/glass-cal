import React from 'react';
import { ViewType } from '../types';
import { Calendar, Clock, CalendarDays, CalendarRange } from 'lucide-react';

interface ZoomSelectorProps {
  viewType: ViewType;
  onViewChange: (viewType: ViewType) => void;
}

const ZOOM_LEVELS = [
  { type: 'year' as const, label: 'Year', icon: CalendarRange },
  { type: 'month' as const, label: 'Month', icon: Calendar },
  { type: 'week' as const, label: 'Week', icon: CalendarDays },
  { type: 'day' as const, label: 'Day', icon: Clock },
];

export const ZoomSelector: React.FC<ZoomSelectorProps> = ({ viewType, onViewChange }) => {
  return (
    <div className="flex items-center gap-1 sm:gap-2 p-1.5 sm:p-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
      {ZOOM_LEVELS.map(({ type, label, icon: Icon }) => (
        <button
          key={type}
          onClick={() => onViewChange(type)}
          aria-label={`${label} view`}
          className={`
            flex items-center justify-center gap-2 min-h-[44px] min-w-[44px] px-3 sm:px-4 py-2
            rounded-lg transition-all duration-200 touch-manipulation
            ${viewType === type
              ? 'bg-white/20 text-white shadow-lg'
              : 'text-white/70 hover:bg-white/10 active:bg-white/15 hover:text-white'
            }
          `}
        >
          <Icon className="w-4 h-4" />
          <span className="font-medium hidden sm:inline">{label}</span>
        </button>
      ))}
    </div>
  );
};
