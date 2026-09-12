import { useEffect, useRef, useState } from 'react';

interface AnimatedNumberProps {
  value: number;
  /** Optional formatter, e.g. formatCurrency or formatCompactNumber */
  format?: (n: number) => string;
  /** Duration in ms */
  duration?: number;
  className?: string;
}

/**
 * Smoothly counts from the previous value to the new value using
 * requestAnimationFrame — no framer-motion spring needed.
 */
export function AnimatedNumber({
  value,
  format,
  duration = 600,
  className,
}: AnimatedNumberProps) {
  const [display, setDisplay] = useState(value);
  const startRef = useRef(value);
  const startTimeRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const prevValueRef = useRef(value);

  useEffect(() => {
    // Only animate when value actually changes
    if (value === prevValueRef.current) return;

    const from = prevValueRef.current;
    prevValueRef.current = value;
    startRef.current = from;
    startTimeRef.current = null;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);

    function step(timestamp: number) {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const progress = Math.min(elapsed / duration, 1);

      // ease-out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(from + (value - from) * ease);
      setDisplay(current);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(step);
      }
    }

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [value, duration]);

  const formatted = format ? format(display) : display.toLocaleString('en-IN');

  return <span className={className}>{formatted}</span>;
}
