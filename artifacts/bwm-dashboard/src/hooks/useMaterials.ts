import { mockMaterials, Material, CategoryNames } from '@/mock/materials';
import { create } from 'zustand';

// Re-export so feature components can import from one place
export type { Material } from '@/mock/materials';
export { CategoryNames } from '@/mock/materials';

interface MaterialFilters {
  search: string;
  category: string;
  demand: string[];
  hazardLevel: string[];
  aiSupported: boolean | null;
  priceRange: [number, number];
  tags: string[];
  sortBy: string;
}

interface MaterialStore {
  materials: Material[];
  filters: MaterialFilters;
  setSearch: (search: string) => void;
  setCategory: (category: string) => void;
  toggleDemand: (demand: string) => void;
  toggleHazardLevel: (level: string) => void;
  setAiSupported: (supported: boolean | null) => void;
  setPriceRange: (range: [number, number]) => void;
  toggleTag: (tag: string) => void;
  setSortBy: (sort: string) => void;
  resetFilters: () => void;
  toggleFavorite: (id: string) => void;
}

const initialFilters: MaterialFilters = {
  search: '',
  category: 'All',
  demand: [],
  hazardLevel: [],
  aiSupported: null,
  priceRange: [0, 2000],
  tags: [],
  sortBy: 'popular',
};

export const useMaterialStore = create<MaterialStore>((set) => ({
  materials: mockMaterials,
  filters: initialFilters,
  
  setSearch: (search) => set((state) => ({ filters: { ...state.filters, search } })),
  setCategory: (category) => set((state) => ({ filters: { ...state.filters, category } })),
  
  toggleDemand: (demand) => set((state) => ({
    filters: {
      ...state.filters,
      demand: state.filters.demand.includes(demand) 
        ? state.filters.demand.filter(d => d !== demand)
        : [...state.filters.demand, demand]
    }
  })),
  
  toggleHazardLevel: (level) => set((state) => ({
    filters: {
      ...state.filters,
      hazardLevel: state.filters.hazardLevel.includes(level)
        ? state.filters.hazardLevel.filter(h => h !== level)
        : [...state.filters.hazardLevel, level]
    }
  })),
  
  setAiSupported: (aiSupported) => set((state) => ({ filters: { ...state.filters, aiSupported } })),
  setPriceRange: (priceRange) => set((state) => ({ filters: { ...state.filters, priceRange } })),
  
  toggleTag: (tag) => set((state) => ({
    filters: {
      ...state.filters,
      tags: state.filters.tags.includes(tag)
        ? state.filters.tags.filter(t => t !== tag)
        : [...state.filters.tags, tag]
    }
  })),
  
  setSortBy: (sortBy) => set((state) => ({ filters: { ...state.filters, sortBy } })),
  
  resetFilters: () => set({ filters: initialFilters }),
  
  toggleFavorite: (id) => set((state) => ({
    materials: state.materials.map(m => m.id === id ? { ...m, isFavorite: !m.isFavorite } : m)
  }))
}));
