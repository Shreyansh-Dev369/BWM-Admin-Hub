import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: { label: string; onClick: () => void };
  icon?: ReactNode;
  variant?: 'default' | 'search' | 'error';
  className?: string;
}

export function EmptyState({ title, description, action, icon, variant = 'default', className }: EmptyStateProps) {
  
  const getIcon = () => {
    if (icon) return icon;
    if (variant === 'search') {
      return (
        <svg className="w-16 h-16 text-muted-foreground/40 mb-2 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
      );
    }
    if (variant === 'error') {
      return (
        <svg className="w-16 h-16 text-destructive/40 mb-2 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
          <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
          <path d="M12 9v4" />
          <path d="M12 17h.01" />
        </svg>
      );
    }
    return (
      <svg className="w-16 h-16 text-muted-foreground/40 mb-2 mx-auto" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
        <rect width="20" height="14" x="2" y="7" rx="2" ry="2" />
        <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
      </svg>
    );
  };

  return (
    <div className={cn("flex flex-col items-center justify-center p-12 text-center rounded-xl border border-dashed border-border bg-muted/20 min-h-[300px]", className)}>
      <div className="mb-4 text-muted-foreground">
        {getIcon()}
      </div>
      <h3 className="text-lg font-medium text-foreground mb-1">{title}</h3>
      <p className="text-muted-foreground max-w-sm mb-6 text-sm">{description}</p>
      {action && (
        <Button onClick={action.onClick} variant={variant === 'error' ? 'destructive' : 'default'}>
          {action.label}
        </Button>
      )}
    </div>
  );
}
