import React, { forwardRef } from 'react';

interface GlassCardProps extends React.HTMLAttributes<HTMLDivElement> {
  isDragging?: boolean;
}

export const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ children, className = '', isDragging = false, style, onClick, ...rest }, ref) => {
    return (
      <div
        ref={ref}
        {...rest}
        className={`
          bg-white/10 border border-white/20 rounded-xl
          shadow-lg hover:shadow-xl transition-all duration-300
          ${isDragging ? 'opacity-50 scale-105' : 'hover:bg-white/15'}
          ${onClick ? 'cursor-pointer' : ''}
          ${className}
        `}
        style={{
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)',
          ...style,
        }}
        onClick={onClick}
      >
        {children}
      </div>
    );
  }
);

GlassCard.displayName = 'GlassCard';
