import { cn } from '@/lib/utils';
import { Status, BookingStatus, PaymentMethod, CommissionStatus } from '@/types';

type BadgeType = Status | BookingStatus | PaymentMethod | CommissionStatus | 'verified' | 'pending' | 'rejected' | 'generated' | 'success' | 'failed' | 'inactive';

interface StatusBadgeProps {
  status: BadgeType;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  let colorClass = 'bg-gray-500/10 text-gray-700 border-gray-500/20 dark:text-gray-300 shadow-xs';

  switch (status.toLowerCase()) {
    // Emerald / Green
    case 'active':
    case 'completed':
    case 'success':
    case 'verified':
    case 'paid':
    case 'generated':
      colorClass = 'bg-emerald-500/15 text-emerald-600 border-emerald-500/35 dark:text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.25)] font-bold';
      break;

    // Amber / Yellow
    case 'pending':
    case 'in-progress':
    case 'processing':
    case 'wallet':
      colorClass = 'bg-amber-500/15 text-amber-600 border-amber-500/35 dark:text-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.25)] font-bold';
      break;

    // Orange
    case 'suspended':
      colorClass = 'bg-orange-500/15 text-orange-600 border-orange-500/35 dark:text-orange-400 shadow-[0_0_12px_rgba(249,115,22,0.25)] font-bold';
      break;

    // Red / Rose
    case 'blocked':
    case 'cancelled':
    case 'failed':
    case 'rejected':
    case 'inactive':
      colorClass = 'bg-rose-500/15 text-rose-600 border-rose-500/35 dark:text-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.25)] font-bold';
      break;

    // Blue / Cyan
    case 'confirmed':
    case 'upi':
    case 'bank':
      colorClass = 'bg-blue-500/15 text-blue-600 border-blue-500/35 dark:text-blue-400 shadow-[0_0_12px_rgba(59,130,246,0.25)] font-bold';
      break;
  }

  return (
    <span className={cn(
      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-extrabold border backdrop-blur-xs transition-all duration-200 hover:scale-105",
      colorClass,
      className
    )}>
      <span className="h-1.5 w-1.5 rounded-full bg-current mr-1.5 animate-pulse" />
      {status.charAt(0).toUpperCase() + status.slice(1).replace(/-/g, ' ')}
    </span>
  );
}
