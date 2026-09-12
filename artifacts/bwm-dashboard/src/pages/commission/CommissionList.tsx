import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, DataTable, MetricCard } from '@/components/shared';
import { mockCommissions } from '@/mock/commissions';
import { Commission } from '@/types';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import { Download, Filter, Percent, CalendarDays, X, Upload, ChevronDown, FileSpreadsheet } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';

type FilterState = {
  minRate: string;
  maxRate: string;
  minCommission: string;
  maxCommission: string;
  status: string;
  minBookingAmount: string;
  maxBookingAmount: string;
};

const initialFilters: FilterState = {
  minRate: '',
  maxRate: '',
  minCommission: '',
  maxCommission: '',
  status: '',
  minBookingAmount: '',
  maxBookingAmount: '',
};

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="space-y-1.5 text-sm flex flex-col">
      <span className="font-medium text-foreground">{label}</span>
      {children}
    </label>
  );
}

export function CommissionList() {
  const { toast } = useToast();
  const [commissions, setCommissions] = useState<Commission[]>(mockCommissions);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(initialFilters);
  const [isFilterPanelOpen, setFilterPanelOpen] = useState(false);

  const handleExport = (format: string) => {
    toast({
      title: "Exporting Commissions",
      description: `Commission records are being exported in ${format} format.`,
    });
  };

  const handleImport = (fileType: string) => {
    toast({
      title: "Import Initiated",
      description: `Select a valid ${fileType} file to import commission data.`,
    });
  };

  const filteredCommissions = useMemo(() => {
    const minR = appliedFilters.minRate === '' ? null : Number(appliedFilters.minRate);
    const maxR = appliedFilters.maxRate === '' ? null : Number(appliedFilters.maxRate);
    const minC = appliedFilters.minCommission === '' ? null : Number(appliedFilters.minCommission);
    const maxC = appliedFilters.maxCommission === '' ? null : Number(appliedFilters.maxCommission);
    const minB = appliedFilters.minBookingAmount === '' ? null : Number(appliedFilters.minBookingAmount);
    const maxB = appliedFilters.maxBookingAmount === '' ? null : Number(appliedFilters.maxBookingAmount);

    return commissions.filter((comm) => {
      const matchesStatus = !appliedFilters.status || comm.status === appliedFilters.status;

      const rate = comm.commissionPercentage;
      const matchesMinRate = minR === null || rate >= minR;
      const matchesMaxRate = maxR === null || rate <= maxR;

      const val = comm.commissionAmount;
      const matchesMinComm = minC === null || val >= minC;
      const matchesMaxComm = maxC === null || val <= maxC;

      const amt = comm.bookingAmount;
      const matchesMinBooking = minB === null || amt >= minB;
      const matchesMaxBooking = maxB === null || amt <= maxB;

      return (
        matchesStatus &&
        matchesMinRate &&
        matchesMaxRate &&
        matchesMinComm &&
        matchesMaxComm &&
        matchesMinBooking &&
        matchesMaxBooking
      );
    });
  }, [commissions, appliedFilters]);

  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;

  const columns = [
    {
      header: 'Vendor',
      accessorKey: 'vendorName' as keyof Commission,
      sortable: true,
      className: 'font-medium'
    },
    {
      header: 'Booking ID',
      accessorKey: 'bookingId' as keyof Commission,
      sortable: true,
      cell: (item: Commission) => <span className="font-mono text-xs">{item.bookingId}</span>
    },
    {
      header: 'Booking Amt',
      accessorKey: 'bookingAmount' as keyof Commission,
      sortable: true,
      cell: (item: Commission) => formatCurrency(item.bookingAmount)
    },
    {
      header: 'Rate',
      accessorKey: 'commissionPercentage' as keyof Commission,
      cell: (item: Commission) => `${item.commissionPercentage}%`
    },
    {
      header: 'Commission',
      accessorKey: 'commissionAmount' as keyof Commission,
      sortable: true,
      cell: (item: Commission) => <span className="font-bold text-primary">{formatCurrency(item.commissionAmount)}</span>
    },
    {
      header: 'Settlement Date',
      accessorKey: 'settlementDate' as keyof Commission,
      sortable: true,
      cell: (item: Commission) => formatDate(item.settlementDate)
    },
    {
      header: 'Status',
      accessorKey: 'status' as keyof Commission,
      sortable: true,
      cell: (item: Commission) => <StatusBadge status={item.status} />
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <PageHeader 
        title="Commission Management" 
        description="Track platform commissions earned from completed bookings."
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline">
                <FileSpreadsheet className="mr-2 h-4 w-4" />
                Import / Export
                <ChevronDown className="ml-2 h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onClick={() => handleImport('CSV')}>
                <Upload className="mr-2 h-4 w-4" />
                Import CSV (.csv)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleImport('Excel')}>
                <Upload className="mr-2 h-4 w-4" />
                Import Excel (.xlsx)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => handleExport('PDF')}>
                <Download className="mr-2 h-4 w-4 text-rose-500" />
                Export as PDF (.pdf)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('CSV')}>
                <Download className="mr-2 h-4 w-4 text-emerald-500" />
                Export as CSV (.csv)
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport('Excel')}>
                <Download className="mr-2 h-4 w-4 text-blue-500" />
                Export as Excel (.xlsx)
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Today's Commission" value={formatCurrency(4500)} icon={<Percent className="w-5 h-5" />} trend="up" change={15} variant="emerald" />
        <MetricCard title="Monthly Commission" value={formatCurrency(84320)} icon={<CalendarDays className="w-5 h-5" />} trend="up" change={8} variant="purple" />
        <MetricCard title="Total Earnings" value={formatCurrency(1254300)} icon={<Percent className="w-5 h-5" />} variant="blue" />
        <MetricCard title="Pending Settlements" value={formatCurrency(12400)} icon={<Percent className="w-5 h-5" />} variant="amber" />
      </div>

      {activeFilterCount > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {Object.entries(appliedFilters)
            .filter(([, value]) => value)
            .map(([key, value]) => (
              <button
                type="button"
                key={key}
                className="flex items-center gap-1 rounded-full border bg-muted px-3 py-1 text-xs"
                onClick={() => {
                  const nextFilters = {
                    ...appliedFilters,
                    [key]: '',
                  };
                  setAppliedFilters(nextFilters);
                  setFilters(nextFilters);
                }}
              >
                {key}: {value}
                <X className="h-3 w-3" />
              </button>
            ))}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setFilters(initialFilters);
              setAppliedFilters(initialFilters);
            }}
          >
            Clear all
          </Button>
        </div>
      )}

      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <DataTable 
          data={filteredCommissions}
          columns={columns}
          searchKey="vendorName"
          searchPlaceholder="Search vendor..."
          actions={
            <Popover open={isFilterPanelOpen} onOpenChange={setFilterPanelOpen}>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm" className="h-9">
                  <Filter className="w-4 h-4 mr-2" /> Filter
                  {activeFilterCount > 0 && (
                    <span className="ml-2 rounded-full bg-primary px-2 py-0.5 text-[10px] text-primary-foreground">
                      {activeFilterCount}
                    </span>
                  )}
                </Button>
              </PopoverTrigger>

              <PopoverContent
                align="end"
                side="bottom"
                sideOffset={8}
                className="w-[380px] max-w-[calc(100vw-24px)] rounded-lg border bg-popover p-0 shadow-xl"
              >
                <div className="flex items-start justify-between border-b px-5 py-4">
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Filter Commissions</h3>
                    <p className="mt-1 text-xs leading-5 text-muted-foreground">
                      Narrow commissions by rate, commission, settlement status, or booking amount.
                    </p>
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="-mr-2 -mt-1 h-8 w-8 p-0"
                    onClick={() => setFilterPanelOpen(false)}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="max-h-[60vh] space-y-4 overflow-y-auto px-5 py-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="Settlement Status">
                      <select
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15"
                        value={filters.status}
                        onChange={(e) => setFilters((curr) => ({ ...curr, status: e.target.value }))}
                      >
                        <option value="">All statuses</option>
                        <option value="paid">Paid</option>
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                      </select>
                    </Field>
                  </div>

                  <div>
                    <div className="mb-2">
                      <p className="text-sm font-medium text-foreground">Commission Rate (%)</p>
                      <p className="text-xs text-muted-foreground">Filter by minimum and/or maximum rate percentage.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        value={filters.minRate}
                        onChange={(e) => setFilters((curr) => ({ ...curr, minRate: e.target.value }))}
                        placeholder="Minimum %"
                      />
                      <input
                        type="number"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        value={filters.maxRate}
                        onChange={(e) => setFilters((curr) => ({ ...curr, maxRate: e.target.value }))}
                        placeholder="Maximum %"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2">
                      <p className="text-sm font-medium text-foreground">Commission Amount</p>
                      <p className="text-xs text-muted-foreground">Filter by minimum and/or maximum commission value.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        value={filters.minCommission}
                        onChange={(e) => setFilters((curr) => ({ ...curr, minCommission: e.target.value }))}
                        placeholder="Minimum"
                      />
                      <input
                        type="number"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        value={filters.maxCommission}
                        onChange={(e) => setFilters((curr) => ({ ...curr, maxCommission: e.target.value }))}
                        placeholder="Maximum"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="mb-2">
                      <p className="text-sm font-medium text-foreground">Booking Amount</p>
                      <p className="text-xs text-muted-foreground">Filter by minimum and/or maximum booking amount.</p>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <input
                        type="number"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        value={filters.minBookingAmount}
                        onChange={(e) => setFilters((curr) => ({ ...curr, minBookingAmount: e.target.value }))}
                        placeholder="Minimum"
                      />
                      <input
                        type="number"
                        className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                        value={filters.maxBookingAmount}
                        onChange={(e) => setFilters((curr) => ({ ...curr, maxBookingAmount: e.target.value }))}
                        placeholder="Maximum"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 border-t bg-muted/20 px-5 py-3">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setFilters(initialFilters);
                      setAppliedFilters(initialFilters);
                    }}
                  >
                    Reset
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      setAppliedFilters(filters);
                      setFilterPanelOpen(false);
                    }}
                  >
                    Apply Filters
                  </Button>
                </div>
              </PopoverContent>
            </Popover>
          }
        />
      </div>
    </motion.div>
  );
}
