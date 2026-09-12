import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Material, useMaterialStore } from '@/hooks/useMaterials';
import { MaterialCard } from '@/features/materials/MaterialCard';
import { MaterialFilters } from '@/features/materials/MaterialFilters';
import { MaterialDrawer } from '@/features/materials/MaterialDrawer';
import { MaterialFormModal } from '@/features/materials/MaterialFormModal';
import { MetricCard } from '@/components/shared/MetricCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { 
  Search, SlidersHorizontal, Plus, ChevronDown, 
  Flame, TrendingUp, Gem, Recycle, Bot, Factory, 
  Home, AlertTriangle, Star, Clock 
} from 'lucide-react';
import { CategoryNames } from '@/mock/materials';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const SMART_COLLECTIONS = [
  { id: 'trending', label: 'Trending', icon: Flame },
  { id: 'high-value', label: 'High Value', icon: Gem },
  { id: 'rising-prices', label: 'Rising Prices', icon: TrendingUp },
  { id: 'most-recycled', label: 'Most Recycled', icon: Recycle },
  { id: 'ai-detectable', label: 'AI Detectable', icon: Bot },
  { id: 'industrial', label: 'Industrial', icon: Factory },
  { id: 'residential', label: 'Residential', icon: Home },
  { id: 'hazardous', label: 'Hazardous', icon: AlertTriangle },
];

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.05 }
  }
};

const item: import('framer-motion').Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, stiffness: 300, damping: 24 } }
};

export function MaterialCatalog() {
  const { materials, filters, setSearch, setCategory, toggleTag, setSortBy } = useMaterialStore();
  
  const [isFiltersOpen, setIsFiltersOpen] = useState(true);
  const [selectedMaterialId, setSelectedMaterialId] = useState<string | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [materialToEdit, setMaterialToEdit] = useState<Material | null>(null);

  const filteredMaterials = useMemo(() => {
    return materials.filter(m => {
      // Text Search
      if (filters.search && !m.name.toLowerCase().includes(filters.search.toLowerCase()) && !m.subcategory.toLowerCase().includes(filters.search.toLowerCase())) return false;
      // Category
      if (filters.category !== 'All' && m.category !== filters.category) return false;
      // Demand
      if (filters.demand.length > 0 && !filters.demand.includes(m.demand)) return false;
      // Hazard
      if (filters.hazardLevel.length > 0 && !filters.hazardLevel.includes(m.hazardLevel)) return false;
      // AI Supported
      if (filters.aiSupported !== null && m.aiSupported !== filters.aiSupported) return false;
      // Price Range
      if (m.estimatedPrice < filters.priceRange[0] || m.estimatedPrice > filters.priceRange[1]) return false;
      // Tags (Smart Collections)
      if (filters.tags.length > 0) {
        if (filters.tags.includes('Favorites') && !m.isFavorite) return false;
        const otherTags = filters.tags.filter(t => t !== 'Favorites');
        if (otherTags.length > 0 && !otherTags.every(t => m.tags.includes(t))) return false;
      }
      return true;
    }).sort((a, b) => {
      if (filters.sortBy === 'price-high') return b.estimatedPrice - a.estimatedPrice;
      if (filters.sortBy === 'price-low') return a.estimatedPrice - b.estimatedPrice;
      if (filters.sortBy === 'name') return a.name.localeCompare(b.name);
      if (filters.sortBy === 'recent') return new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime();
      return b.popularity - a.popularity; // 'popular' default
    });
  }, [materials, filters]);

  // Derived metrics
  const totalAi = materials.filter(m => m.aiSupported).length;
  const totalHazardous = materials.filter(m => m.hazardLevel !== 'None').length;
  const avgPrice = Math.round(materials.reduce((acc, m) => acc + m.estimatedPrice, 0) / materials.length);
  const totalVolume = materials.reduce((acc, m) => acc + m.monthlyCollection, 0);

  const handleEdit = (material: Material) => {
    setMaterialToEdit(material);
    setIsFormOpen(true);
  };

  const handleAdd = () => {
    setMaterialToEdit(null);
    setIsFormOpen(true);
  };

  return (
    <div className="flex h-full flex-col overflow-hidden bg-background">
      
      {/* Header */}
      <header className="px-6 py-4 border-b bg-card z-10 shrink-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Material Intelligence Catalog</h1>
            <p className="text-muted-foreground text-sm">Manage pricing, classification rules, and availability for all recyclable materials.</p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                type="search"
                placeholder="Search materials..."
                className="w-full md:w-[300px] pl-9 bg-background"
                value={filters.search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2">
                  Sort By <ChevronDown className="w-4 h-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-[180px]">
                <DropdownMenuItem onClick={() => setSortBy('popular')}>Most Popular</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('recent')}>Recently Added</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('price-high')}>Price: High to Low</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('price-low')}>Price: Low to High</DropdownMenuItem>
                <DropdownMenuItem onClick={() => setSortBy('name')}>Name: A to Z</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button onClick={() => setIsFiltersOpen(!isFiltersOpen)} variant={isFiltersOpen ? "secondary" : "outline"} size="icon">
              <SlidersHorizontal className="w-4 h-4" />
            </Button>
            
            <Button onClick={handleAdd} className="gap-2">
              <Plus className="w-4 h-4" /> Add Material
            </Button>
          </div>
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Filters */}
        <MaterialFilters isOpen={isFiltersOpen} onClose={() => setIsFiltersOpen(false)} />

        {/* Main Content Area */}
        <div className="flex-1 overflow-y-auto flex flex-col">
          
          <div className="p-6 space-y-6 flex-1">
            {/* Metrics Strip */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <MetricCard title="Total Materials" value={materials.length} className="py-4" />
              <MetricCard title="Categories" value={CategoryNames.length} className="py-4" />
              <MetricCard title="AI-Supported" value={totalAi} className="py-4" />
              <MetricCard title="Hazardous" value={totalHazardous} className="py-4" />
              <MetricCard title="Avg Price/kg" value={`₹${avgPrice}`} className="py-4" />
              <MetricCard title="Monthly Vol" value={`${Math.round(totalVolume/1000)}k t`} className="py-4" />
            </div>

            {/* Navigation / Filters Row */}
            <div className="space-y-4">
              {/* Category Pills */}
              <ScrollArea className="w-full whitespace-nowrap pb-2 -mb-2">
                <div className="flex gap-2 w-max">
                  <Button
                    variant={filters.category === 'All' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setCategory('All')}
                    className="rounded-full px-4"
                  >
                    All Categories
                  </Button>
                  {CategoryNames.map(cat => (
                    <Button
                      key={cat}
                      variant={filters.category === cat ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => setCategory(cat)}
                      className="rounded-full px-4"
                    >
                      {cat}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" className="invisible" />
              </ScrollArea>

              {/* Smart Collections */}
              <ScrollArea className="w-full whitespace-nowrap pb-2 -mb-2">
                <div className="flex gap-2 w-max">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => toggleTag('Favorites')}
                    className={cn("rounded-full px-4 gap-2", filters.tags.includes('Favorites') && "bg-rose-50 border-rose-200 text-rose-700 hover:bg-rose-100 hover:text-rose-800 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20")}
                  >
                    <Star className={cn("w-3.5 h-3.5", filters.tags.includes('Favorites') && "fill-current")} />
                    Favorites
                  </Button>
                  
                  {SMART_COLLECTIONS.map(({ id, label, icon: Icon }) => (
                    <Button
                      key={id}
                      variant="outline"
                      size="sm"
                      onClick={() => toggleTag(id)}
                      className={cn("rounded-full px-4 gap-2 transition-colors", 
                        filters.tags.includes(id) && "bg-primary text-primary-foreground border-primary hover:bg-primary/90 hover:text-primary-foreground"
                      )}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </Button>
                  ))}
                </div>
                <ScrollBar orientation="horizontal" className="invisible" />
              </ScrollArea>
            </div>

            {/* Grid */}
            <div className="pt-2">
              <div className="mb-4 flex items-center justify-between text-sm text-muted-foreground">
                <p>Showing {filteredMaterials.length} materials</p>
              </div>

              {filteredMaterials.length > 0 ? (
                <motion.div 
                  variants={container}
                  initial="hidden"
                  animate="show"
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 pb-20"
                >
                  <AnimatePresence mode="popLayout">
                    {filteredMaterials.map(material => (
                      <motion.div key={material.id} variants={item} layout>
                        <MaterialCard 
                          material={material} 
                          onClick={() => setSelectedMaterialId(material.id)} 
                        />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <div className="text-center py-20 flex flex-col items-center justify-center border-2 border-dashed rounded-xl bg-card/50">
                  <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
                    <Search className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold mb-1">No materials found</h3>
                  <p className="text-muted-foreground max-w-sm mb-4">
                    Try adjusting your filters or search query to find what you're looking for.
                  </p>
                  <Button variant="outline" onClick={() => useMaterialStore.getState().resetFilters()}>
                    Clear all filters
                  </Button>
                </div>
              )}
            </div>
            
          </div>
        </div>
      </div>

      {/* Modals & Drawers */}
      <MaterialDrawer 
        materialId={selectedMaterialId} 
        onClose={() => setSelectedMaterialId(null)} 
        onEdit={(m) => { setSelectedMaterialId(null); handleEdit(m); }}
      />
      
      <MaterialFormModal 
        material={materialToEdit}
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
      />

    </div>
  );
}