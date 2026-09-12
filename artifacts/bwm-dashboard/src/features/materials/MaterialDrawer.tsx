import { Material, useMaterialStore } from '@/hooks/useMaterials';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { LineChart, Line, ResponsiveContainer, Tooltip as RechartsTooltip, XAxis, YAxis, CartesianGrid } from 'recharts';
import { Bot, Leaf, ShieldAlert, ArrowUpRight, ArrowDownRight, Minus, Edit, Archive, Trash2, Box, Droplets, Zap, Activity } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatCurrency } from '@/lib/formatters';

interface MaterialDrawerProps {
  materialId: string | null;
  onClose: () => void;
  onEdit: (material: Material) => void;
}

const getCategoryGradient = (category: string) => {
  switch (category) {
    case 'Metals': return 'from-amber-500/20 to-amber-500/5';
    case 'Plastics': return 'from-blue-500/20 to-blue-500/5';
    case 'Paper': return 'from-emerald-500/20 to-emerald-500/5';
    case 'Glass': return 'from-cyan-500/20 to-cyan-500/5';
    case 'E-Waste': return 'from-purple-500/20 to-purple-500/5';
    case 'Batteries': return 'from-rose-500/20 to-rose-500/5';
    case 'Hazardous Waste': return 'from-red-500/20 to-red-500/5';
    default: return 'from-slate-500/20 to-slate-500/5';
  }
};

const STEPS = [
  'Collection & Segregation',
  'Sorting & AI Verification',
  'Cleaning & Preparation',
  'Processing & Shredding',
  'Melting/Recycling',
  'Secondary Raw Material'
];

export function MaterialDrawer({ materialId, onClose, onEdit }: MaterialDrawerProps) {
  const { materials } = useMaterialStore();
  const material = materials.find(m => m.id === materialId);

  if (!material) return null;

  const chartData = material.priceHistory.map((val, i) => {
    const d = new Date();
    d.setMonth(d.getMonth() - (11 - i));
    return {
      month: d.toLocaleString('default', { month: 'short' }),
      price: val
    };
  });

  const isUp = material.priceTrend === 'up';
  const isDown = material.priceTrend === 'down';

  return (
    <Sheet open={!!materialId} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-xl p-0 flex flex-col gap-0 border-l border-border bg-background">
        
        {/* Hero Header */}
        <div className={cn("px-6 pt-12 pb-6 bg-gradient-to-b relative", getCategoryGradient(material.category))}>
          <div className="absolute inset-0 bg-grid-slate-900/[0.04] bg-[bottom_1px_center] dark:bg-grid-slate-400/[0.05]" />
          <div className="relative z-10 flex justify-between items-start">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="secondary" className="bg-background/80 backdrop-blur">
                  {material.category}
                </Badge>
                <Badge variant="outline" className="bg-background/80 backdrop-blur">
                  {material.grade}
                </Badge>
                {material.aiSupported && (
                  <Badge variant="outline" className="bg-indigo-500/10 text-indigo-600 border-indigo-500/20 gap-1">
                    <Bot className="w-3 h-3" /> AI Ready
                  </Badge>
                )}
              </div>
              <SheetTitle className="text-3xl font-bold tracking-tight mb-1">{material.name}</SheetTitle>
              <SheetDescription className="text-foreground/70">
                {material.subcategory} • Added {new Date(material.addedDate).toLocaleDateString()}
              </SheetDescription>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 px-6 py-6">
          <div className="space-y-8">
            
            {/* Price Block */}
            <div className="grid grid-cols-3 gap-4">
              <div className="col-span-1 p-4 rounded-xl bg-card border hover-elevate">
                <p className="text-sm font-medium text-muted-foreground mb-1">Current Price</p>
                <div className="flex items-baseline gap-1">
                  <span className="text-2xl font-bold">₹{material.estimatedPrice}</span>
                  <span className="text-sm text-muted-foreground">/{material.unit}</span>
                </div>
                <div className="flex items-center mt-2 gap-1.5">
                  <span className={cn(
                    "flex items-center text-xs font-medium px-1.5 py-0.5 rounded",
                    isUp ? "bg-emerald-500/10 text-emerald-600" : isDown ? "bg-rose-500/10 text-rose-600" : "bg-slate-500/10 text-slate-600"
                  )}>
                    {isUp && <ArrowUpRight className="w-3 h-3 mr-0.5" />}
                    {isDown && <ArrowDownRight className="w-3 h-3 mr-0.5" />}
                    {!isUp && !isDown && <Minus className="w-3 h-3 mr-0.5" />}
                    {material.priceTrend === 'stable' ? 'Stable' : 'Trending'}
                  </span>
                </div>
              </div>
              
              <div className="col-span-2 p-4 rounded-xl bg-card border">
                <p className="text-sm font-medium text-muted-foreground mb-4 flex items-center justify-between">
                  <span>12-Month History</span>
                  <Activity className="w-4 h-4" />
                </p>
                <div className="h-[80px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <RechartsTooltip 
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                        formatter={(value: number) => [`₹${value}`, 'Price']}
                        labelStyle={{ color: 'hsl(var(--foreground))' }}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="price" 
                        stroke={isUp ? 'hsl(142 71% 45%)' : isDown ? 'hsl(348 83% 47%)' : 'hsl(215 16% 47%)'} 
                        strokeWidth={2}
                        dot={false}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Description */}
            <div>
              <h4 className="text-sm font-semibold mb-2">About this Material</h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {material.description}
              </p>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-3 rounded-lg bg-card border">
                <p className="text-xs text-muted-foreground mb-1">Demand</p>
                <p className="font-semibold text-sm">{material.demand}</p>
              </div>
              <div className="p-3 rounded-lg bg-card border">
                <p className="text-xs text-muted-foreground mb-1">Recyclable</p>
                <p className="font-semibold text-sm">{material.recyclablePercent}%</p>
              </div>
              <div className="p-3 rounded-lg bg-card border">
                <p className="text-xs text-muted-foreground mb-1">Hazard Risk</p>
                <p className="font-semibold text-sm flex items-center gap-1">
                  {material.hazardLevel !== 'None' && <ShieldAlert className="w-3 h-3 text-rose-500" />}
                  {material.hazardLevel}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-card border">
                <p className="text-xs text-muted-foreground mb-1">Vol / Month</p>
                <p className="font-semibold text-sm">{material.monthlyCollection}t</p>
              </div>
            </div>

            {/* Environmental Impact */}
            <div>
              <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                <Leaf className="w-4 h-4 text-emerald-500" />
                Environmental Impact
              </h4>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-emerald-500/5 border border-emerald-500/20 p-3 rounded-lg text-center">
                  <Box className="w-5 h-5 mx-auto mb-2 text-emerald-600" />
                  <p className="text-xs text-emerald-600/80 mb-1">Carbon Saved</p>
                  <p className="font-bold text-emerald-700 dark:text-emerald-400">{material.carbonSavings} kg</p>
                </div>
                <div className="bg-blue-500/5 border border-blue-500/20 p-3 rounded-lg text-center">
                  <Droplets className="w-5 h-5 mx-auto mb-2 text-blue-600" />
                  <p className="text-xs text-blue-600/80 mb-1">Water Saved</p>
                  <p className="font-bold text-blue-700 dark:text-blue-400">{Math.round(material.carbonSavings * 4.2)} L</p>
                </div>
                <div className="bg-amber-500/5 border border-amber-500/20 p-3 rounded-lg text-center">
                  <Zap className="w-5 h-5 mx-auto mb-2 text-amber-600" />
                  <p className="text-xs text-amber-600/80 mb-1">Energy Saved</p>
                  <p className="font-bold text-amber-700 dark:text-amber-400">{Math.round(material.carbonSavings * 1.8)} kWh</p>
                </div>
              </div>
            </div>

            {/* Recycling Timeline */}
            <div>
              <h4 className="text-sm font-semibold mb-4">Standard Processing Pipeline</h4>
              <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2.5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                {STEPS.map((step, i) => (
                  <div key={i} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                    <div className="flex items-center justify-center w-5 h-5 rounded-full border border-primary bg-background shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 z-10 shadow-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                    </div>
                    <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.5rem)] p-3 rounded-lg border bg-card/50 text-sm font-medium">
                      {step}
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </ScrollArea>

        {/* Footer Actions */}
        <div className="p-4 border-t bg-background/80 backdrop-blur flex justify-between items-center gap-3">
          <Button variant="outline" className="text-rose-600 hover:text-rose-700 hover:bg-rose-50" size="icon">
            <Trash2 className="w-4 h-4" />
          </Button>
          <div className="flex gap-2">
            <Button variant="secondary" className="gap-2">
              <Archive className="w-4 h-4" /> Archive
            </Button>
            <Button onClick={() => onEdit(material)} className="gap-2">
              <Edit className="w-4 h-4" /> Edit Material
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}