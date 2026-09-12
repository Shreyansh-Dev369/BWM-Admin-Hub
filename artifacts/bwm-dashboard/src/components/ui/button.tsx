import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 whitespace-nowrap text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0 active:scale-[0.98]',
  {
    variants: {
      variant: {
        default:
          'bg-[#4ade80] text-[#152922] font-extrabold border-2 border-[#152922] dark:border-[#4ade80] shadow-[4px_4px_0_#152922] dark:shadow-[4px_4px_0_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#152922] rounded-full',
        mint:
          'bg-[#4ade80] text-[#152922] font-extrabold border-2 border-[#152922] dark:border-[#4ade80] shadow-[4px_4px_0_#152922] dark:shadow-[4px_4px_0_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#152922] rounded-full',
        dark:
          'bg-[#152922] text-white dark:bg-[#4ade80] dark:text-[#152922] font-bold border-1.5 border-[#152922] dark:border-[#4ade80] shadow-[3px_3px_0_#152922] dark:shadow-[3px_3px_0_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 rounded-xl',
        destructive:
          'bg-[#ef4444] text-white border-1.5 border-[#152922] shadow-[3px_3px_0_#152922] hover:-translate-x-0.5 hover:-translate-y-0.5 rounded-xl',
        outline:
          'border-1.5 border-[#152922] dark:border-[#2a473c] bg-transparent text-foreground hover:bg-[#f0fdf4] dark:hover:bg-[#166534]/20 rounded-full hover:-translate-y-0.5',
        secondary:
          'bg-[#f0fdf4] dark:bg-[#1c3329] text-[#152922] dark:text-[#f0fdf4] border-1.5 border-[#152922] dark:border-[#2a473c] shadow-[2px_2px_0_#152922] dark:shadow-[2px_2px_0_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 rounded-xl',
        ghost: 'border border-transparent text-foreground hover:bg-muted/70 rounded-xl',
        link: 'text-primary underline-offset-4 hover:underline font-semibold',
      },
      size: {
        default: 'min-h-9 px-4 py-2',
        sm: 'min-h-8 rounded-lg px-3 text-xs',
        lg: 'min-h-11 rounded-2xl px-8 text-base',
        icon: 'h-9 w-9 rounded-xl',
        pill: 'min-h-9 px-5 py-2 rounded-full',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  },
);
Button.displayName = 'Button';

export { Button, buttonVariants };
