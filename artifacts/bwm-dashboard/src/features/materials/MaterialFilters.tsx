import { motion, AnimatePresence } from 'framer-motion';
import { Material, useMaterialStore } from '@/hooks/useMaterials';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Slider } from '@/components/ui/slider';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CategoryNames } from '@/mock/materials';
import { X, SlidersHorizontal, Trash2 } from 'lucide-react';

interface MaterialFiltersProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MaterialFilters({ isOpen, onClose }: MaterialFiltersProps) {
  const { filters, toggleDemand, toggleHazardLevel, setAiSupported, setPriceRange, resetFilters } = useMaterialStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: 280, opacity: 1 }}
          exit={{ width: 0, opacity: 0 }}
          className="h-full border-r bg-card flex flex-col overflow-hidden shrink-0"
        >
          <div className="p-4 border-b flex items-center justify-between">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
              <h3 className="font-semibold">Filters</h3>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose} className="h-8 w-8 lg:hidden">
              <X className="w-4 h-4" />
            </Button>
          </div>

          <ScrollArea className="flex-1">
            <div className="p-4 space-y-6">
              {/* Price Range */}
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="text-sm font-medium">Price Range (₹/kg)</h4>
                  <span className="text-xs text-muted-foreground">
                    ₹{filters.priceRange[0]} - ₹{filters.priceRange[1]}
                  </span>
                </div>
                <Slider
                  defaultValue={[0, 2000]}
                  max={2000}
                  step={10}
                  value={filters.priceRange}
                  onValueChange={(val) => setPriceRange(val as [number, number])}
                />
              </div>

              <Separator />

              {/* Demand */}
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Demand Level</h4>
                <div className="space-y-2">
                  {['High', 'Medium', 'Low'].map((level) => (
                    <div key={level} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`demand-${level}`} 
                        checked={filters.demand.includes(level)}
                        onCheckedChange={() => toggleDemand(level)}
                      />
                      <Label htmlFor={`demand-${level}`} className="text-sm font-normal">
                        {level} Demand
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Hazard Level */}
              <div className="space-y-3">
                <h4 className="text-sm font-medium">Hazard Level</h4>
                <div className="space-y-2">
                  {['None', 'Low', 'Medium', 'High'].map((level) => (
                    <div key={level} className="flex items-center space-x-2">
                      <Checkbox 
                        id={`hazard-${level}`}
                        checked={filters.hazardLevel.includes(level)}
                        onCheckedChange={() => toggleHazardLevel(level)}
                      />
                      <Label htmlFor={`hazard-${level}`} className="text-sm font-normal">
                        {level} Hazard
                      </Label>
                    </div>
                  ))}
                </div>
              </div>

              <Separator />

              {/* AI Supported */}
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-medium">AI Detectable</h4>
                  <p className="text-xs text-muted-foreground">Material can be classified by AI</p>
                </div>
                <Switch 
                  checked={filters.aiSupported === true}
                  onCheckedChange={(checked) => setAiSupported(checked ? true : null)}
                />
              </div>

            </div>
          </ScrollArea>

          <div className="p-4 border-t bg-card/50 backdrop-blur">
            <Button 
              variant="outline" 
              className="w-full text-muted-foreground hover:text-foreground"
              onClick={resetFilters}
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Reset All Filters
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}