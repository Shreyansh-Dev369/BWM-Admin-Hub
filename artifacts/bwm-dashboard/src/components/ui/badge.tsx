import * as React from 'react';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const badgeVariants = cva(
  'whitespace-nowrap inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
  {
    variants: {
      variant: {
        default:
          'border-[#152922] bg-[#4ade80] text-[#152922] font-extrabold shadow-xs',
        secondary:
          'border-[#152922]/30 bg-[#f0fdf4] text-[#152922] dark:bg-[#1c3329] dark:text-[#f0fdf4]',
        destructive:
          'border-[#ef4444]/40 bg-[#ef4444]/10 text-[#ef4444] dark:bg-[#ef4444]/20 font-bold',
        outline:
          'text-foreground border border-border bg-transparent',
        mint:
          'bg-[#dcfce7] text-[#166534] dark:bg-[#166534]/30 dark:text-[#4ade80] font-extrabold border border-[#152922]/20 dark:border-[#4ade80]/30 rounded-md',
        dark:
          'bg-[#152922] text-[#4ade80] font-black border border-[#4ade80]/40 rounded-md',
        warning:
          'bg-[#fef3c7] text-[#c9860b] dark:bg-[#78350f]/40 dark:text-[#fbbf24] font-bold border border-[#c9860b]/30 rounded-md',
        success:
          'bg-[#dcfce7] text-[#15803d] dark:bg-[#14532d]/40 dark:text-[#4ade80] font-bold border border-[#15803d]/30 rounded-md',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
