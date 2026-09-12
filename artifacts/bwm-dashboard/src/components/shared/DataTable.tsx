import { ReactNode, useState, useMemo } from 'react';
import { Search, ChevronDown, ChevronUp, ChevronsUpDown, Filter, Download } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

export interface Column<T> {
  header: string;
  accessorKey?: keyof T;
  cell?: (item: T) => ReactNode;
  sortable?: boolean;
  className?: string;
}

interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  searchKey?: keyof T;
  searchPlaceholder?: string;
  onRowClick?: (item: T) => void;
  actions?: ReactNode;
  emptyMessage?: string;
  isLoading?: boolean;
}

export function DataTable<T>({ 
  data, 
  columns, 
  searchKey, 
  searchPlaceholder = "Search...", 
  onRowClick,
  actions,
  emptyMessage = "No results found.",
  isLoading = false
}: DataTableProps<T>) {
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof T | null; direction: 'asc' | 'desc' | null }>({
    key: null,
    direction: null
  });

  const handleSort = (key: keyof T) => {
    let direction: 'asc' | 'desc' | null = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    } else if (sortConfig.key === key && sortConfig.direction === 'desc') {
      direction = null;
    }
    setSortConfig({ key: direction ? key : null, direction });
  };

  const filteredData = useMemo(() => {
    let result = data;
    
    if (search && searchKey) {
      const lowerSearch = search.toLowerCase();
      result = result.filter(item => {
        const val = item[searchKey];
        return val && String(val).toLowerCase().includes(lowerSearch);
      });
    }

    if (sortConfig.key && sortConfig.direction) {
      result = [...result].sort((a, b) => {
        if (a[sortConfig.key!] < b[sortConfig.key!]) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (a[sortConfig.key!] > b[sortConfig.key!]) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [data, search, searchKey, sortConfig]);

  return (
    <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col">
      {(searchKey || actions) && (
        <div className="p-4 border-b border-border flex flex-col sm:flex-row justify-between items-center gap-4">
          {searchKey ? (
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                placeholder={searchPlaceholder}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-sm bg-background border border-border rounded-lg outline-none focus:border-primary transition-colors"
              />
            </div>
          ) : <div />}
          
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            {actions}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted/50 text-muted-foreground uppercase text-xs">
            <tr>
              {columns.map((col, idx) => (
                <th 
                  key={idx} 
                  className={cn("px-4 py-3 font-semibold", col.className, col.sortable && "cursor-pointer select-none")}
                  onClick={() => col.sortable && col.accessorKey && handleSort(col.accessorKey)}
                >
                  <div className="flex items-center">
                    {col.header}
                    {col.sortable && col.accessorKey && (
                      <span className="ml-1">
                        {sortConfig.key === col.accessorKey ? (
                          sortConfig.direction === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
                        ) : (
                          <ChevronsUpDown className="w-3 h-3 opacity-50" />
                        )}
                      </span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {isLoading ? (
              // Skeleton loading
              Array.from({ length: 5 }).map((_, idx) => (
                <tr key={`skeleton-${idx}`}>
                  {columns.map((col, cIdx) => (
                    <td key={cIdx} className={cn("px-4 py-4", col.className)}>
                      <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                    </td>
                  ))}
                </tr>
              ))
            ) : filteredData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-12 text-center text-muted-foreground">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              <AnimatePresence initial={false}>
                {filteredData.map((item, idx) => (
                  <motion.tr 
                    key={idx}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, delay: Math.min(idx * 0.05, 0.5) }}
                    className={cn(
                      "hover:bg-muted/30 transition-colors group",
                      onRowClick && "cursor-pointer"
                    )}
                    onClick={() => onRowClick && onRowClick(item)}
                  >
                    {columns.map((col, cIdx) => (
                      <td key={cIdx} className={cn("px-4 py-3 align-middle", col.className)}>
                        {col.cell ? col.cell(item) : col.accessorKey ? String(item[col.accessorKey]) : null}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </AnimatePresence>
            )}
          </tbody>
        </table>
      </div>
      
      {/* Pagination placeholder */}
      {!isLoading && filteredData.length > 0 && (
        <div className="p-4 border-t border-border flex items-center justify-between text-xs text-muted-foreground bg-card">
          <div>Showing {filteredData.length} entries</div>
          <div className="flex space-x-1">
            <Button variant="outline" size="sm" disabled>Previous</Button>
            <Button variant="outline" size="sm" disabled>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
}
