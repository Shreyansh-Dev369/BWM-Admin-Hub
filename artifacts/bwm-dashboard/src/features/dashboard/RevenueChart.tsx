import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';
import { formatCompactNumber } from '@/lib/formatters';
import { motion } from 'framer-motion';
import { useTimeRange } from '@/context/TimeRangeContext';
import { TimeRangeSelector } from '@/components/shared/TimeRangeSelector';

const revenueDatasets = {
  '1D': [
    { label: '00:00', revenue: 12000 },
    { label: '04:00', revenue: 8500 },
    { label: '08:00', revenue: 34000 },
    { label: '12:00', revenue: 68000 },
    { label: '16:00', revenue: 82000 },
    { label: '20:00', revenue: 54000 },
    { label: '23:59', revenue: 21000 },
  ],
  '7D': [
    { label: 'Mon', revenue: 145000 },
    { label: 'Tue', revenue: 168000 },
    { label: 'Wed', revenue: 152000 },
    { label: 'Thu', revenue: 189000 },
    { label: 'Fri', revenue: 210000 },
    { label: 'Sat', revenue: 198000 },
    { label: 'Sun', revenue: 176000 },
  ],
  '30D': [
    { label: 'Week 1', revenue: 420000 },
    { label: 'Week 2', revenue: 485000 },
    { label: 'Week 3', revenue: 512000 },
    { label: 'Week 4', revenue: 560000 },
  ],
  '90D': [
    { label: 'Month 1', revenue: 1850000 },
    { label: 'Month 2', revenue: 2120000 },
    { label: 'Month 3', revenue: 2450000 },
  ],
  '180D': [
    { label: 'Mar', revenue: 1450000 },
    { label: 'Apr', revenue: 1680000 },
    { label: 'May', revenue: 1920000 },
    { label: 'Jun', revenue: 2150000 },
    { label: 'Jul', revenue: 2380000 },
    { label: 'Aug', revenue: 2650000 },
  ],
  '360D': [
    { label: 'Sep', revenue: 1200000 },
    { label: 'Oct', revenue: 1350000 },
    { label: 'Nov', revenue: 1480000 },
    { label: 'Dec', revenue: 1620000 },
    { label: 'Jan', revenue: 1750000 },
    { label: 'Feb', revenue: 1890000 },
    { label: 'Mar', revenue: 2050000 },
    { label: 'Apr', revenue: 2200000 },
    { label: 'May', revenue: 2350000 },
    { label: 'Jun', revenue: 2500000 },
    { label: 'Jul', revenue: 2700000 },
    { label: 'Aug', revenue: 2950000 },
  ],
};

export function RevenueChart() {
  const { timeRange } = useTimeRange();
  const filteredData = revenueDatasets[timeRange] || revenueDatasets['30D'];

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h4 className="text-sm font-semibold text-muted-foreground">Revenue Trend ({timeRange})</h4>
        <TimeRangeSelector size="sm" id="revenue-chart-selector" />
      </div>

      <motion.div
        key={timeRange}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="h-[300px] w-full"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={filteredData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" strokeOpacity={0.5} />
            <XAxis
              dataKey="label"
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
              tickFormatter={(value) => `₹${formatCompactNumber(value)}`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                borderColor: 'hsl(var(--border))',
                borderRadius: '8px',
                boxShadow: 'var(--shadow-lg)',
              }}
              itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 500 }}
              labelStyle={{ color: 'hsl(var(--muted-foreground))', marginBottom: '4px' }}
              formatter={(value: number) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
            />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="hsl(var(--primary))"
              strokeWidth={3}
              fillOpacity={1}
              fill="url(#colorRevenue)"
              animationDuration={600}
              animationEasing="ease-out"
            />
          </AreaChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
