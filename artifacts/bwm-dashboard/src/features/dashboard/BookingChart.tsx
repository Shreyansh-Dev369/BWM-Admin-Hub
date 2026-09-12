import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { motion } from 'framer-motion';
import { useTimeRange } from '@/context/TimeRangeContext';
import { TimeRangeSelector } from '@/components/shared/TimeRangeSelector';

const bookingDatasets = {
  '1D': [
    { label: '00:00 - 04:00', bookings: 4 },
    { label: '04:00 - 08:00', bookings: 11 },
    { label: '08:00 - 12:00', bookings: 28 },
    { label: '12:00 - 16:00', bookings: 35 },
    { label: '16:00 - 20:00', bookings: 22 },
    { label: '20:00 - 24:00', bookings: 9 },
  ],
  '7D': [
    { label: 'Mon', bookings: 34 },
    { label: 'Tue', bookings: 42 },
    { label: 'Wed', bookings: 38 },
    { label: 'Thu', bookings: 51 },
    { label: 'Fri', bookings: 64 },
    { label: 'Sat', bookings: 58 },
    { label: 'Sun', bookings: 47 },
  ],
  '30D': [
    { label: 'Week 1', bookings: 210 },
    { label: 'Week 2', bookings: 245 },
    { label: 'Week 3', bookings: 280 },
    { label: 'Week 4', bookings: 315 },
  ],
  '90D': [
    { label: 'Month 1', bookings: 890 },
    { label: 'Month 2', bookings: 1040 },
    { label: 'Month 3', bookings: 1210 },
  ],
  '180D': [
    { label: 'Mar', bookings: 780 },
    { label: 'Apr', bookings: 850 },
    { label: 'May', bookings: 940 },
    { label: 'Jun', bookings: 1050 },
    { label: 'Jul', bookings: 1180 },
    { label: 'Aug', bookings: 1320 },
  ],
  '360D': [
    { label: 'Sep', bookings: 650 },
    { label: 'Oct', bookings: 710 },
    { label: 'Nov', bookings: 790 },
    { label: 'Dec', bookings: 860 },
    { label: 'Jan', bookings: 940 },
    { label: 'Feb', bookings: 1020 },
    { label: 'Mar', bookings: 1110 },
    { label: 'Apr', bookings: 1200 },
    { label: 'May', bookings: 1310 },
    { label: 'Jun', bookings: 1420 },
    { label: 'Jul', bookings: 1540 },
    { label: 'Aug', bookings: 1680 },
  ],
};

export function BookingChart() {
  const { timeRange } = useTimeRange();
  const filteredData = bookingDatasets[timeRange] || bookingDatasets['30D'];

  return (
    <div className="w-full space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <h4 className="text-sm font-semibold text-muted-foreground">Bookings Volume ({timeRange})</h4>
        <TimeRangeSelector size="sm" id="booking-chart-selector" />
      </div>

      <motion.div
        key={timeRange}
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
        className="h-[300px] w-full"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={filteredData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
              cursor={{ fill: 'hsl(var(--muted))', opacity: 0.4 }}
            />
            <Bar
              dataKey="bookings"
              fill="hsl(var(--chart-2))"
              radius={[4, 4, 0, 0]}
              animationDuration={600}
              animationEasing="ease-out"
            />
          </BarChart>
        </ResponsiveContainer>
      </motion.div>
    </div>
  );
}
