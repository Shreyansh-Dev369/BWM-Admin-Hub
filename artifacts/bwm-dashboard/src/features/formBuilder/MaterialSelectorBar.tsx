import { useState } from 'react';
import { useFormBuilderStore } from '@/hooks/useFormBuilderStore';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { 
  Laptop, Smartphone, Zap, Recycle, Package, Battery, 
  Plus, Check, Sparkles
} from 'lucide-react';

const ICON_MAP: Record<string, any> = {
  Laptop: Laptop,
  Smartphone: Smartphone,
  Zap: Zap,
  Recycle: Recycle,
  Package: Package,
  Battery: Battery,
};

interface MaterialSelectorBarProps {
  onOpenCreateSchemaModal: () => void;
}

export function MaterialSelectorBar({ onOpenCreateSchemaModal }: MaterialSelectorBarProps) {
  const { schemas, activeSchemaId, setActiveSchemaId } = useFormBuilderStore();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', ...Array.from(new Set(schemas.map((s) => s.category)))];

  const filteredSchemas = selectedCategory === 'All' 
    ? schemas 
    : schemas.filter((s) => s.category === selectedCategory);

  return (
    <div className="space-y-3">
      {/* Category Pills Strip */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full [&::-webkit-scrollbar]:hidden">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all',
                selectedCategory === cat
                  ? 'bg-foreground text-background shadow-xs'
                  : 'bg-muted/70 text-muted-foreground hover:bg-muted hover:text-foreground'
              )}
            >
              {cat}
            </button>
          ))}
        </div>

        <Button
          onClick={onOpenCreateSchemaModal}
          size="sm"
          variant="outline"
          className="gap-1.5 text-xs font-semibold rounded-full shrink-0 h-8 px-3.5 border-dashed hover:border-primary hover:text-primary"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Material</span>
        </Button>
      </div>

      {/* Material Item Pills */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2.5">
        {filteredSchemas.map((schema) => {
          const isSelected = schema.id === activeSchemaId;
          const IconComponent = ICON_MAP[schema.iconName] || Sparkles;

          return (
            <button
              key={schema.id}
              onClick={() => setActiveSchemaId(schema.id)}
              className={cn(
                'flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all',
                isSelected
                  ? 'bg-primary/10 border-primary text-primary shadow-xs font-bold ring-1 ring-primary'
                  : 'bg-card border-border/60 hover:border-border text-foreground hover:bg-muted/30'
              )}
            >
              <div
                className={cn(
                  'w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs',
                  isSelected ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
                )}
              >
                <IconComponent className="w-4 h-4" />
              </div>

              <div className="min-w-0 flex-1">
                <div className="text-xs font-bold truncate leading-tight">{schema.materialName}</div>
                <div className="text-[10px] text-muted-foreground truncate font-normal">
                  ₹{schema.baseValuation.toLocaleString('en-IN')} base
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
