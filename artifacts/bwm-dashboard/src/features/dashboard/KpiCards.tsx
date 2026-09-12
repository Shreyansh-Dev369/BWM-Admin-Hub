import React, { useMemo } from 'react';
import { AnimatedNumber } from '@/components/shared/AnimatedNumber';
import { useLiveData } from '@/hooks/useLiveData';
import { formatCurrency, formatCompactNumber } from '@/lib/formatters';
import { kpiData } from '@/mock/dashboard';
import {
  IndianRupee, Users, Store, CalendarCheck,
  Wallet, Percent, ShieldAlert
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { LineChart, Line, ResponsiveContainer, YAxis } from 'recharts';
import { useTimeRange } from '@/context/TimeRangeContext';

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const item = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 25 } }
};

function generateSparklineData(trend: 'up' | 'down' | 'neutral', length = 8) {
  let base = 50;
  return Array.from({ length }).map(() => {
    const change = Math.random() * 20 - (trend === 'down' ? 15 : trend === 'up' ? 5 : 10);
    base = Math.max(10, base + change);
    return { value: base };
  });
}

type CardColorTheme = 'emerald' | 'blue' | 'purple' | 'amber' | 'rose' | 'teal' | 'indigo' | 'fuchsia';

const THEME_STYLES: Record<CardColorTheme, {
  cardBg: string;
  borderColor: string;
  iconBg: string;
  iconColor: string;
  sparklineColor: string;
}> = {
  emerald: {
    cardBg: 'bg-white dark:bg-[#15241d]',
    borderColor: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#4ade80] text-[#152922] border-1.5 border-[#152922]',
    iconColor: 'text-[#152922]',
    sparklineColor: '#15803d',
  },
  blue: {
    cardBg: 'bg-white dark:bg-[#15241d]',
    borderColor: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#dcfce7] text-[#166534] border-1.5 border-[#152922]',
    iconColor: 'text-[#166534]',
    sparklineColor: '#15803d',
  },
  purple: {
    cardBg: 'bg-white dark:bg-[#15241d]',
    borderColor: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#818cf8]/20 text-[#818cf8] border-1.5 border-[#152922]',
    iconColor: 'text-[#818cf8]',
    sparklineColor: '#818cf8',
  },
  amber: {
    cardBg: 'bg-white dark:bg-[#15241d]',
    borderColor: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#fef3c7] text-[#c9860b] border-1.5 border-[#152922]',
    iconColor: 'text-[#c9860b]',
    sparklineColor: '#d97706',
  },
  rose: {
    cardBg: 'bg-white dark:bg-[#15241d]',
    borderColor: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#fee2e2] text-[#ef4444] border-1.5 border-[#152922]',
    iconColor: 'text-[#ef4444]',
    sparklineColor: '#ef4444',
  },
  teal: {
    cardBg: 'bg-white dark:bg-[#15241d]',
    borderColor: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#4ade80] text-[#152922] border-1.5 border-[#152922]',
    iconColor: 'text-[#152922]',
    sparklineColor: '#4ade80',
  },
  indigo: {
    cardBg: 'bg-white dark:bg-[#15241d]',
    borderColor: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#818cf8]/25 text-[#818cf8] border-1.5 border-[#152922]',
    iconColor: 'text-[#818cf8]',
    sparklineColor: '#818cf8',
  },
  fuchsia: {
    cardBg: 'bg-white dark:bg-[#15241d]',
    borderColor: 'border-1.5 border-[#152922] dark:border-[#2a473c]',
    iconBg: 'bg-[#dcfce7] text-[#166534] border-1.5 border-[#152922]',
    iconColor: 'text-[#166534]',
    sparklineColor: '#15803d',
  },
};

function ColorfulMetricCard({
  title,
  rawValue,
  format,
  change,
  trend,
  icon,
  theme = 'emerald',
  className,
  flashing,
}: {
  title: string;
  rawValue: number;
  format?: (n: number) => string;
  change?: number;
  trend?: 'up' | 'down' | 'neutral';
  icon?: React.ReactNode;
  theme?: CardColorTheme;
  className?: string;
  flashing?: boolean;
}) {
  const sparklineData = useMemo(() => generateSparklineData(trend || 'neutral'), [trend]);
  const style = THEME_STYLES[theme] || THEME_STYLES.emerald;

  return (
    <div
      className={cn(
        'p-5 rounded-[14px] shadow-[4px_4px_0_#152922] dark:shadow-[4px_4px_0_#000000] hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#152922] transition-all duration-200 overflow-hidden relative group',
        style.cardBg,
        style.borderColor,
        flashing && 'ring-2 ring-[#4ade80]',
        className
      )}
    >
      <AnimatePresence>
        {flashing && (
          <motion.div
            key="flash"
            initial={{ opacity: 0.45 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6 }}
            className="absolute inset-0 bg-[#4ade80]/20 rounded-[14px] pointer-events-none z-10"
          />
        )}
      </AnimatePresence>

      <div className="flex justify-between items-start mb-3 relative z-20">
        <div>
          <p className="text-[11px] font-black uppercase tracking-wider text-[#152922] dark:text-[#4ade80] mb-1">{title}</p>
          <h3 className="text-3xl font-black tracking-[-0.04em] text-[#152922] dark:text-[#f0fdf4]">
            <AnimatedNumber value={rawValue} format={format} />
          </h3>
        </div>
        {icon && (
          <motion.div
            animate={flashing ? { scale: [1, 1.15, 1] } : {}}
            transition={{ duration: 0.3 }}
            className={cn(
              'w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-[2px_2px_0_#152922] transition-transform duration-200 group-hover:scale-105 font-black',
              style.iconBg,
              style.iconColor
            )}
          >
            {icon}
          </motion.div>
        )}
      </div>

      <div className="flex items-end justify-between mt-4 relative z-20">
        <div className="flex items-center">
          {trend === 'up' && (
            <span className="flex items-center text-xs font-black text-[#166534] dark:text-[#4ade80] bg-[#dcfce7] dark:bg-[#166534]/40 border border-[#152922]/20 px-2.5 py-0.5 rounded-md">
              ↑ {change}%
            </span>
          )}
          {trend === 'down' && (
            <span className="flex items-center text-xs font-black text-[#ef4444] bg-[#fee2e2] dark:bg-[#ef4444]/20 border border-[#ef4444]/30 px-2.5 py-0.5 rounded-md">
              ↓ {change}%
            </span>
          )}
          {change !== undefined && (
            <span className="text-[11px] font-bold text-[#152922]/70 dark:text-[#94a3b8] ml-2">vs prev period</span>
          )}
        </div>

        <div className="w-18 h-9 opacity-80 group-hover:opacity-100 transition-opacity">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={sparklineData}>
              <YAxis domain={['dataMin', 'dataMax']} hide />
              <Line
                type="monotone"
                dataKey="value"
                stroke={style.sparklineColor}
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

export function KpiCards() {
  const { liveKpi, updatedFields } = useLiveData();
  const { timeRange, getMultiplier } = useTimeRange();
  const mult = getMultiplier();

  const scaledRevenue = Math.round(liveKpi.totalRevenue * mult);
  const scaledCommission = Math.round(liveKpi.monthlyCommission * mult);
  const scaledBookings = Math.round(liveKpi.todayBookings * Math.max(0.1, mult));

  const bookingsTitle = timeRange === '1D' ? "Today's Bookings" : `Bookings (${timeRange})`;
  const commissionTitle = timeRange === '1D' ? "Daily Commission" : `Commission (${timeRange})`;

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8"
    >
      <motion.div variants={item}>
        <ColorfulMetricCard
          title={`Revenue (${timeRange})`}
          rawValue={scaledRevenue}
          format={formatCurrency}
          change={kpiData.totalRevenue.change}
          trend="up"
          theme="emerald"
          icon={<IndianRupee className="w-5 h-5" />}
          flashing={updatedFields.has('totalRevenue')}
        />
      </motion.div>
      <motion.div variants={item}>
        <ColorfulMetricCard
          title="Total Vendors"
          rawValue={liveKpi.totalVendors}
          format={formatCompactNumber}
          change={kpiData.totalVendors.change}
          trend="up"
          theme="blue"
          icon={<Store className="w-5 h-5" />}
          flashing={updatedFields.has('totalVendors')}
        />
      </motion.div>
      <motion.div variants={item}>
        <ColorfulMetricCard
          title="Total Customers"
          rawValue={liveKpi.totalCustomers}
          format={formatCompactNumber}
          change={kpiData.totalCustomers.change}
          trend="up"
          theme="purple"
          icon={<Users className="w-5 h-5" />}
          flashing={updatedFields.has('totalCustomers')}
        />
      </motion.div>
      <motion.div variants={item}>
        <ColorfulMetricCard
          title={bookingsTitle}
          rawValue={scaledBookings}
          change={Math.abs(kpiData.todayBookings.change)}
          trend="up"
          theme="amber"
          icon={<CalendarCheck className="w-5 h-5" />}
          flashing={updatedFields.has('todayBookings')}
        />
      </motion.div>
      <motion.div variants={item}>
        <ColorfulMetricCard
          title="Pending Approvals"
          rawValue={liveKpi.pendingApprovals}
          change={kpiData.pendingApprovals.change}
          trend="up"
          theme="rose"
          icon={<ShieldAlert className="w-5 h-5" />}
          flashing={updatedFields.has('pendingApprovals')}
        />
      </motion.div>
      <motion.div variants={item}>
        <ColorfulMetricCard
          title="Active Vendors"
          rawValue={liveKpi.activeVendors}
          change={kpiData.activeVendors.change}
          trend="up"
          theme="teal"
          icon={<Store className="w-5 h-5" />}
          flashing={updatedFields.has('activeVendors')}
        />
      </motion.div>
      <motion.div variants={item}>
        <ColorfulMetricCard
          title="Wallet Balance"
          rawValue={liveKpi.walletBalance}
          format={formatCurrency}
          change={kpiData.walletBalance.change}
          trend="up"
          theme="indigo"
          icon={<Wallet className="w-5 h-5" />}
          flashing={updatedFields.has('walletBalance')}
        />
      </motion.div>
      <motion.div variants={item}>
        <ColorfulMetricCard
          title={commissionTitle}
          rawValue={scaledCommission}
          format={formatCurrency}
          change={kpiData.monthlyCommission.change}
          trend="up"
          theme="fuchsia"
          icon={<Percent className="w-5 h-5" />}
          flashing={updatedFields.has('monthlyCommission')}
        />
      </motion.div>
    </motion.div>
  );
}
