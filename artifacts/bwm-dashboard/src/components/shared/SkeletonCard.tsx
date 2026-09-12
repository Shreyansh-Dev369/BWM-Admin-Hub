import { cn } from '@/lib/utils';

interface SkeletonCardProps {
  className?: string;
  rows?: number;
  columns?: number;
  variant?: 'table' | 'card' | 'list';
}

export function SkeletonCard({ className, rows = 1, columns = 1, variant = 'card' }: SkeletonCardProps) {
  if (variant === 'table') {
    return (
      <div className={cn("w-full flex flex-col", className)}>
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="flex border-b border-border p-4 gap-4 items-center">
            {Array.from({ length: columns }).map((_, cIdx) => (
              <div key={cIdx} className="h-4 bg-muted animate-pulse rounded flex-1" />
            ))}
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'list') {
    return (
      <div className={cn("flex flex-col gap-4 w-full", className)}>
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="flex items-center gap-4 p-4 border border-border rounded-lg bg-card">
            <div className="w-10 h-10 rounded-full bg-muted animate-pulse shrink-0" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted animate-pulse rounded w-1/3" />
              <div className="h-3 bg-muted animate-pulse rounded w-1/4" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("p-5 rounded-xl border border-border bg-card shadow-sm flex flex-col gap-4", className)}>
      {Array.from({ length: rows }).map((_, rIdx) => (
        <div key={rIdx} className="space-y-3">
          <div className="h-4 w-1/3 bg-muted animate-pulse rounded" />
          <div className="h-8 w-1/2 bg-muted animate-pulse rounded" />
          <div className="h-2 w-full bg-muted animate-pulse rounded" />
          <div className="h-2 w-2/3 bg-muted animate-pulse rounded" />
        </div>
      ))}
    </div>
  );
}
