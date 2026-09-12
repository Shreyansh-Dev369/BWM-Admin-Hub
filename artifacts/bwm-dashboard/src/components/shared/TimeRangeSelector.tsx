import React, { useState, useRef, useEffect } from 'react';
import { CalendarDays, ChevronRight, ChevronLeft, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTimeRange, TimeRangeOption, TIME_RANGE_OPTIONS } from '@/context/TimeRangeContext';
import { cn } from '@/lib/utils';

interface TimeRangeSelectorProps {
  value?: TimeRangeOption;
  onChange?: (range: TimeRangeOption) => void;
  showIcon?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  id?: string;
  variant?: 'expandable' | 'inline';
}

export const TimeRangeSelector: React.FC<TimeRangeSelectorProps> = ({
  value,
  onChange,
  showIcon = true,
  size = 'md',
  className,
  id = 'time-range-selector',
  variant = 'expandable',
}) => {
  const globalTimeRange = useTimeRange();
  const currentRange = value ?? globalTimeRange.timeRange;
  
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleSelect = (range: TimeRangeOption) => {
    if (onChange) {
      onChange(range);
    }
    globalTimeRange.setTimeRange(range);
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isSm = size === 'sm';

  if (variant === 'inline') {
    return (
      <div
        aria-label="Select timeframe filter"
        className={cn(
          'inline-flex items-center gap-1 rounded-xl border border-border/70 bg-muted/40 p-1 backdrop-blur-md shadow-xs transition-all duration-200 hover:border-border',
          className
        )}
      >
        {showIcon && (
          <div className="flex items-center pl-1.5 pr-1 text-muted-foreground shrink-0">
            <CalendarDays className={cn(isSm ? 'h-3.5 w-3.5' : 'h-4 w-4')} />
          </div>
        )}

        <div className="flex items-center gap-0.5 shrink-0">
          {TIME_RANGE_OPTIONS.map((range) => {
            const isActive = currentRange === range;
            return (
              <button
                key={range}
                type="button"
                onClick={() => handleSelect(range)}
                className={cn(
                  'relative flex items-center justify-center rounded-lg font-bold transition-all duration-150 shrink-0 select-none outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                  isSm ? 'px-2 py-1 text-[10px]' : 'px-2.5 py-1 text-xs',
                  isActive
                    ? 'text-primary dark:text-primary-foreground font-extrabold'
                    : 'text-muted-foreground hover:text-foreground hover:bg-background/50'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId={`${id}-active-pill-inline`}
                    className="absolute inset-0 rounded-lg bg-background dark:bg-accent border border-border/60 shadow-xs z-0"
                    transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                  />
                )}
                <span className="relative z-10">{range}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-label="Calendar timeframe selector"
      className={cn('relative inline-flex items-center z-30 select-none', className)}
    >
      <div className="inline-flex items-center gap-1 rounded-2xl border border-border/80 bg-background/80 p-1 backdrop-blur-md shadow-sm transition-all duration-200 hover:border-primary/50 hover:shadow-md">
        {/* Calendar Trigger Button */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          title="Click to open timeframe calendar options"
          aria-expanded={isOpen}
          className={cn(
            'flex items-center gap-2 rounded-xl px-2.5 py-1.5 font-bold transition-colors outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
            isOpen
              ? 'bg-primary/10 text-primary border border-primary/20'
              : 'text-foreground hover:bg-muted/60'
          )}
        >
          <CalendarDays className={cn('text-primary transition-transform duration-200', isOpen && 'scale-110', isSm ? 'h-4 w-4' : 'h-4.5 w-4.5')} />
          <span className={cn('font-extrabold tracking-tight', isSm ? 'text-xs' : 'text-sm')}>
            {currentRange}
          </span>
          {isOpen ? (
            <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          )}
        </button>

        {/* Horizontal Expandable Container */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ width: 0, opacity: 0, scaleX: 0.9 }}
              animate={{ width: 'auto', opacity: 1, scaleX: 1 }}
              exit={{ width: 0, opacity: 0, scaleX: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              className="flex items-center gap-1 overflow-hidden pl-1 pr-1 border-l border-border/60"
            >
              {TIME_RANGE_OPTIONS.map((range) => {
                const isActive = currentRange === range;
                return (
                  <button
                    key={range}
                    type="button"
                    onClick={() => {
                      handleSelect(range);
                    }}
                    className={cn(
                      'relative flex items-center justify-center rounded-xl font-bold transition-all duration-150 shrink-0 outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                      isSm ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs',
                      isActive
                        ? 'text-primary dark:text-primary-foreground font-black'
                        : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
                    )}
                  >
                    {isActive && (
                      <motion.div
                        layoutId={`${id}-active-pill-expandable`}
                        className="absolute inset-0 rounded-xl bg-primary/10 dark:bg-primary/20 border border-primary/30 shadow-2xs z-0"
                        transition={{ type: 'spring', stiffness: 450, damping: 35 }}
                      />
                    )}
                    <span className="relative z-10 flex items-center gap-1">
                      {isActive && <Check className="h-3 w-3 text-primary stroke-[3]" />}
                      {range}
                    </span>
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
