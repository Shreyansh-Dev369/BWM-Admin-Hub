import { ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

interface MetricCardProps {
  title: string;
  value: string | number;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
  icon?: ReactNode;
  className?: string;
  chart?: ReactNode;
  variant?: 'emerald' | 'blue' | 'indigo' | 'purple' | 'amber' | 'rose' | 'default';
}

const VARIANT_STYLES: Record<string, { bg: string; border: string; iconBg: string }> = {
  emerald: {
    bg: 'bg-white dark:bg-[#15241d]',
    border: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#4ade80] text-[#152922] border border-[#152922]',
  },
  blue: {
    bg: 'bg-white dark:bg-[#15241d]',
    border: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#dcfce7] text-[#166534] border border-[#152922]',
  },
  indigo: {
    bg: 'bg-white dark:bg-[#15241d]',
    border: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#818cf8]/20 text-[#818cf8] border border-[#818cf8]/40',
  },
  purple: {
    bg: 'bg-white dark:bg-[#15241d]',
    border: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#818cf8]/20 text-[#818cf8] border border-[#152922]',
  },
  amber: {
    bg: 'bg-white dark:bg-[#15241d]',
    border: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#fef3c7] text-[#c9860b] border border-[#152922]',
  },
  rose: {
    bg: 'bg-white dark:bg-[#15241d]',
    border: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#fee2e2] text-[#ef4444] border border-[#152922]',
  },
  default: {
    bg: 'bg-white dark:bg-[#15241d]',
    border: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#4ade80] text-[#152922] border border-[#152922]',
  },
};

export function MetricCard({ title, value, change, trend, icon, className, chart, variant = 'default' }: MetricCardProps) {
  const v = VARIANT_STYLES[variant] || VARIANT_STYLES.default;

  return (
    <div
      className={cn(
        'p-5 rounded-[14px] shadow-[4px_4px_0_#152922] dark:shadow-[4px_4px_0_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#152922] transition-all duration-200 overflow-hidden relative group',
        v.bg,
        v.border,
        className
      )}
    >
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div>
          <p className="text-[11px] font-black uppercase tracking-wider text-[#152922] dark:text-[#4ade80] mb-1.5">{title}</p>
          <h3 className="text-3xl font-black tracking-[-0.04em] text-[#152922] dark:text-[#f0fdf4]">{value}</h3>
        </div>
        {icon && (
          <div className={cn('w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-[2px_2px_0_#152922] font-black transition-transform duration-200 group-hover:scale-105', v.iconBg)}>
            {icon}
          </div>
        )}
      </div>

      <div className="flex items-end justify-between mt-auto relative z-10">
        <div className="flex items-center">
          {trend === 'up' && (
            <span className="flex items-center text-xs font-black text-[#166534] dark:text-[#4ade80] bg-[#dcfce7] dark:bg-[#166534]/40 border border-[#152922]/20 px-2.5 py-0.5 rounded-md">
              <ArrowUpRight className="w-3.5 h-3.5 mr-0.5 stroke-[3]" />
              +{change}%
            </span>
          )}
          {trend === 'down' && (
            <span className="flex items-center text-xs font-black text-[#ef4444] bg-[#fee2e2] dark:bg-[#ef4444]/20 border border-[#ef4444]/30 px-2.5 py-0.5 rounded-md">
              <ArrowDownRight className="w-3.5 h-3.5 mr-0.5 stroke-[3]" />
              {change}%
            </span>
          )}
          {trend === 'neutral' && (
            <span className="flex items-center text-xs font-black text-[#152922] dark:text-[#f0fdf4] bg-[#f4f2ed] dark:bg-[#1a2a23] border border-[#152922]/20 px-2.5 py-0.5 rounded-md">
              <Minus className="w-3.5 h-3.5 mr-0.5 stroke-[3]" />
              {change}%
            </span>
          )}
          {change !== undefined && (
            <span className="text-[11px] font-bold text-[#152922]/70 dark:text-[#94a3b8] ml-2">vs prev period</span>
          )}
        </div>

        {chart && (
          <div className="w-24 h-10 -mb-2 -mr-2 opacity-90 group-hover:opacity-100 transition-opacity">
            {chart}
          </div>
        )}
      </div>
    </div>
  );
}
