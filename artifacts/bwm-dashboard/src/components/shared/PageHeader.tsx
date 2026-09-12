import { ReactNode } from 'react';
import { cn } from '@/lib/utils';

export function PageHeader({ title, description, actions, className }: { title: string; description?: string; actions?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-3 mb-8 relative", className)}>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-black tracking-[-0.04em] text-[#152922] dark:text-[#f0fdf4]">
            {title}
          </h1>
          {description && <p className="text-[#152922]/70 dark:text-[#94a3b8] mt-1 text-xs md:text-sm font-bold">{description}</p>}
        </div>
        {actions && (
          <div className="flex items-center space-x-2 shrink-0">
            {actions}
          </div>
        )}
      </div>

      <div className="h-[2px] w-full bg-[#152922] dark:bg-[#4ade80] rounded-full" />
    </div>
  );
}
