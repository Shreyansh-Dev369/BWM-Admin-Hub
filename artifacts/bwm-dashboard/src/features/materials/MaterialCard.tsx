import { motion } from 'framer-motion';
import { Material, useMaterialStore } from '@/hooks/useMaterials';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { LineChart, Line, ResponsiveContainer } from 'recharts';
import {
  Heart,
  Bot,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownRight,
  Minus,
  Leaf,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface MaterialCardProps {
  material: Material;
  onClick: () => void;
}

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'Metals':
      return 'text-[#152922] bg-[#fef3c7] border-[#152922]';
    case 'Plastics':
      return 'text-[#152922] bg-[#e0f2fe] border-[#152922]';
    case 'Paper':
      return 'text-[#166534] bg-[#dcfce7] border-[#152922]';
    case 'Glass':
      return 'text-[#152922] bg-[#ecfeff] border-[#152922]';
    case 'E-Waste':
      return 'text-[#818cf8] bg-[#1e1b4b] border-[#818cf8]';
    case 'Batteries':
      return 'text-[#ef4444] bg-[#fee2e2] border-[#152922]';
    case 'Hazardous Waste':
      return 'text-[#ef4444] bg-[#fee2e2] border-[#ef4444]';
    default:
      return 'text-[#152922] bg-[#f4f2ed] border-[#152922]';
  }
};

export function MaterialCard({
  material,
  onClick,
}: MaterialCardProps) {
  const { toggleFavorite } = useMaterialStore();

  const chartData = material.priceHistory.map((value, index) => ({
    value,
    index,
  }));

  const isUp = material.priceTrend === 'up';
  const isDown = material.priceTrend === 'down';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
      className="h-full"
    >
      <Card
        className="group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[14px] border-1.5 border-[#152922] dark:border-[#2a473c] bg-card shadow-[4px_4px_0_#152922] dark:shadow-[4px_4px_0_#000000] hover:shadow-[6px_6px_0_#152922] transition-all duration-200"
        onClick={onClick}
      >
        <div className="absolute right-3 top-3 z-20 flex gap-2">
          <button
            type="button"
            aria-label={
              material.isFavorite
                ? `Remove ${material.name} from favorites`
                : `Add ${material.name} to favorites`
            }
            onClick={(event) => {
              event.stopPropagation();
              toggleFavorite(material.id);
            }}
            className={cn(
              'flex h-8 w-8 items-center justify-center rounded-full border-1.5 border-[#152922] shadow-[2px_2px_0_#152922] transition-all duration-200',
              material.isFavorite
                ? 'bg-[#ef4444] text-white'
                : 'bg-white text-[#152922] hover:bg-[#fee2e2]',
            )}
          >
            <Heart
              className={cn(
                'h-4 w-4',
                material.isFavorite && 'fill-current',
              )}
            />
          </button>
        </div>

        <div className="relative h-[170px] w-full shrink-0 overflow-hidden bg-[#f4f2ed] border-b-1.5 border-[#152922] dark:border-[#2a473c]">
          <img
            src={material.imageUrl}
            alt={material.name}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src =
                'https://images.unsplash.com/photo-1532996122724-e3c354a0b15b?auto=format&fit=crop&w=600&q=80';
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-t from-[#152922]/70 via-transparent to-transparent" />

          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
            <span
              className={cn(
                'px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider rounded-md border-1.5 shadow-[2px_2px_0_#152922]',
                getCategoryColor(material.category),
              )}
            >
              {material.category}
            </span>

            {material.aiSupported && (
              <div className="flex items-center gap-1 rounded-md border-1.5 border-[#152922] bg-[#1e1b4b] px-2 py-0.5 text-[10px] font-black text-[#818cf8] shadow-[2px_2px_0_#152922]">
                <Bot className="h-3 w-3 text-[#818cf8]" />
                <span>AI VISION</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="mb-3">
            <h3 className="line-clamp-1 text-lg font-black tracking-tight text-[#152922] dark:text-[#f0fdf4] group-hover:text-[#4ade80] transition-colors">
              {material.name}
            </h3>

            <p className="mt-0.5 line-clamp-1 text-xs font-bold text-[#152922]/70 dark:text-[#94a3b8]">
              {material.grade} • {material.subcategory}
            </p>
          </div>

          <div className="mb-4 flex items-end justify-between rounded-[10px] border-1.5 border-[#152922] dark:border-[#2a473c] bg-[#faf8f5] dark:bg-[#0f1814] p-3 shadow-[2px_2px_0_#152922]">
            <div>
              <div className="mb-0.5 text-[10px] font-black uppercase tracking-wider text-[#152922] dark:text-[#4ade80]">
                EST. PRICE
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-black tracking-[-0.04em] text-[#15803d] dark:text-[#4ade80]">
                  ₹{material.estimatedPrice}
                </span>

                <span className="text-xs font-bold text-[#152922]/70 dark:text-[#94a3b8]">
                  /{material.unit}
                </span>
              </div>

              <div className="mt-1 flex items-center gap-1">
                {isUp && (
                  <ArrowUpRight className="h-3.5 w-3.5 text-[#15803d] dark:text-[#4ade80] stroke-[3]" />
                )}

                {isDown && (
                  <ArrowDownRight className="h-3.5 w-3.5 text-[#ef4444] stroke-[3]" />
                )}

                {!isUp && !isDown && (
                  <Minus className="h-3.5 w-3.5 text-[#152922]/60 stroke-[3]" />
                )}

                <span
                  className={cn(
                    'text-[11px] font-black',
                    isUp
                      ? 'text-[#15803d] dark:text-[#4ade80]'
                      : isDown
                        ? 'text-[#ef4444]'
                        : 'text-[#152922]/70 dark:text-[#94a3b8]',
                  )}
                >
                  {material.priceTrend === 'stable'
                    ? 'Stable'
                    : `${material.priceTrend}ward`}
                </span>
              </div>
            </div>

            <div className="h-10 w-16 opacity-90">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <Line
                    type="monotone"
                    dataKey="value"
                    stroke={
                      isUp
                        ? '#15803d'
                        : isDown
                          ? '#ef4444'
                          : '#152922'
                    }
                    strokeWidth={2.5}
                    dot={false}
                    isAnimationActive={false}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="mt-auto space-y-3">
            <div className="flex items-center justify-between">
              <span className="bg-[#dcfce7] text-[#166534] font-black border border-[#152922]/20 rounded-md px-2 py-0.5 text-xs">
                {material.demand} Demand
              </span>

              <div className="flex items-center gap-1 rounded-md border border-[#152922]/20 bg-[#faf8f5] dark:bg-[#0f1814] px-2 py-0.5 text-xs font-black text-[#15803d] dark:text-[#4ade80]">
                <Leaf className="h-3 w-3 stroke-[2.5]" />
                {material.carbonSavings}kg CO₂
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 text-xs font-bold">
              <div className="flex-1">
                <div className="mb-1 flex justify-between text-[11px] font-extrabold text-[#152922]/80 dark:text-[#94a3b8]">
                  <span>RECYCLABLE</span>
                  <span>{material.recyclablePercent}%</span>
                </div>

                <div className="h-2 w-full overflow-hidden rounded-full border border-[#152922] bg-[#f4f2ed]">
                  <div
                    className="h-full rounded-full bg-[#4ade80]"
                    style={{
                      width: `${material.recyclablePercent}%`,
                    }}
                  />
                </div>
              </div>

              {material.hazardLevel !== 'None' && (
                <div className="flex shrink-0 items-center gap-1 rounded-md border border-[#ef4444] bg-[#fee2e2] px-2 py-0.5 text-[10px] font-black text-[#ef4444]">
                  <ShieldAlert className="h-3 w-3" />
                  {material.hazardLevel}
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-[#152922]/10 dark:border-[#2a473c]">
            <Button
              type="button"
              variant="default"
              size="sm"
              className="w-full neo-btn-mint text-xs font-black py-1.5"
              onClick={(event) => {
                event.stopPropagation();
                onClick();
              }}
            >
              Quick View
            </Button>
          </div>
        </div>
      </Card>
    </motion.div>
  );
}