import * as React from 'react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<'input'>>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          'flex h-10 w-full rounded-[8px] border-1.5 border-[#152922] dark:border-[#2a473c] bg-background px-3.5 py-2 text-sm font-semibold transition-all file:border-0 file:bg-transparent file:text-sm file:font-bold file:text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4ade80] focus-visible:border-[#152922] disabled:cursor-not-allowed disabled:opacity-50 shadow-[2px_2px_0_#152922] dark:shadow-[2px_2px_0_#000000]',
          className,
        )}
        ref={ref}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export { Input };
