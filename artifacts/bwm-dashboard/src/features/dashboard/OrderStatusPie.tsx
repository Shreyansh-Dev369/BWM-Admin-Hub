import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { orderStatusData } from '@/mock/dashboard';
import { motion } from 'framer-motion';

const VIBRANT_COLORS = [
  '#10b981', // Emerald - Completed
  '#f59e0b', // Amber - Pending
  '#3b82f6', // Sapphire Blue - In Progress
  '#f43f5e', // Rose - Cancelled
];

export function OrderStatusPie() {
  const totalOrders = orderStatusData.reduce((sum, item) => sum + item.value, 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="h-[300px] w-full relative flex flex-col items-center justify-center"
    >
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={orderStatusData}
            cx="50%"
            cy="45%"
            innerRadius={68}
            outerRadius={92}
            paddingAngle={6}
            dataKey="value"
            stroke="none"
            isAnimationActive={true}
            animationDuration={800}
          >
            {orderStatusData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={VIBRANT_COLORS[index % VIBRANT_COLORS.length]}
                className="hover:opacity-85 transition-opacity cursor-pointer"
              />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--card))',
              borderColor: 'hsl(var(--border))',
              borderRadius: '12px',
              boxShadow: '0 10px 30px -10px rgba(0,0,0,0.3)',
              border: '1px solid rgba(255,255,255,0.1)',
            }}
            itemStyle={{ color: 'hsl(var(--foreground))', fontWeight: 600 }}
          />
          <Legend
            verticalAlign="bottom"
            height={40}
            iconType="circle"
            formatter={(value) => <span className="text-foreground font-bold text-xs ml-1">{value}</span>}
            wrapperStyle={{ fontSize: '12px', paddingTop: '12px' }}
          />
        </PieChart>
      </ResponsiveContainer>

      {/* Center Donut Overlay Badge */}
      <div className="absolute top-[38%] left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
        <span className="text-2xl font-black text-foreground drop-shadow-xs">{totalOrders}</span>
        <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Orders</p>
      </div>
    </motion.div>
  );
}
