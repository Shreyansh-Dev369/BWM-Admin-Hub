import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, DataTable, MetricCard } from '@/components/shared';
import { mockBookings } from '@/mock/bookings';
import { Booking } from '@/types';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import { Filter, Eye, X, Upload, ChevronDown, FileSpreadsheet, Download } from 'lucide-react';
import { useLocation } from 'wouter';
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
  status: string;
  material: string;
  minPrice: string;
  maxPrice: string;
  customerName: string;
  vendorName: string;
  pickupDate: string;
};

const initialFilters: FilterState = {
  status: '',
  material: '',
  minPrice: '',
  maxPrice: '',
  customerName: '',
  vendorName: '',
  pickupDate: '',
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

export function BookingList() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [bookings, setBookings] = useState<Booking[]>(mockBookings);
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(initialFilters);
  const [isFilterPanelOpen, setFilterPanelOpen] = useState(false);

  const handleExport = (format: string) => {
    toast({
      title: "Exporting Bookings",
      description: `Bookings list is being exported in ${format} format.`,
    });
  };

  const handleImport = (fileType: string) => {
    toast({
      title: "Import Initiated",
      description: `Select a valid ${fileType} file to import bookings.`,
    });
  };

  const materialsList = ['Electronics', 'Metal', 'Plastic', 'Paper', 'Mixed'];

  const filteredBookings = useMemo(() => {
    const minP = appliedFilters.minPrice === '' ? null : Number(appliedFilters.minPrice);
    const maxP = appliedFilters.maxPrice === '' ? null : Number(appliedFilters.maxPrice);

    return bookings.filter((booking) => {
      const matchesStatus = !appliedFilters.status || booking.status === appliedFilters.status;
      const matchesMaterial = !appliedFilters.material || booking.material === appliedFilters.material;
      const matchesCustomer =
        !appliedFilters.customerName ||
        booking.customerName.toLowerCase().includes(appliedFilters.customerName.toLowerCase());
      const matchesVendor =
        !appliedFilters.vendorName ||
        booking.vendorName.toLowerCase().includes(appliedFilters.vendorName.toLowerCase());
      const matchesDate = !appliedFilters.pickupDate || booking.pickupDate === appliedFilters.pickupDate;

      const price = booking.estimatedPrice;
      const matchesMinPrice = minP === null || price >= minP;
      const matchesMaxPrice = maxP === null || price <= maxP;

      return (
        matchesStatus &&
        matchesMaterial &&
        matchesCustomer &&
        matchesVendor &&
        matchesDate &&
        matchesMinPrice &&
        matchesMaxPrice
      );
    });
  }, [bookings, appliedFilters]);

  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;

  const columns = [
    {
      header: 'Booking ID',
      accessorKey: 'bookingId' as keyof Booking,
      sortable: true,
      cell: (item: Booking) => <span className="font-mono text-xs">{item.bookingId}</span>
    },
    {
      header: 'Date',
      accessorKey: 'pickupDate' as keyof Booking,
      sortable: true,
      cell: (item: Booking) => (
        <div>
          <div className="font-medium">{formatDate(item.pickupDate)}</div>
          <div className="text-xs text-muted-foreground">{item.pickupTime}</div>
        </div>
      )
    },
    {
      header: 'Customer',
      accessorKey: 'customerName' as keyof Booking,
      sortable: true,
    },
    {
      header: 'Vendor',
      accessorKey: 'vendorName' as keyof Booking,
      sortable: true,
    },
    {
      header: 'Material',
      accessorKey: 'material' as keyof Booking,
      cell: (item: Booking) => (
        <span className="text-xs font-medium px-2 py-1 bg-muted rounded">{item.material}</span>
      )
    },
    {
      header: 'Est. Price',
      accessorKey: 'estimatedPrice' as keyof Booking,
      sortable: true,
      cell: (item: Booking) => formatCurrency(item.estimatedPrice)
    },
    {
      header: 'Status',
      accessorKey: 'status' as keyof Booking,
      sortable: true,
      cell: (item: Booking) => <StatusBadge status={item.status} />
    },
    {
      header: 'Actions',
      cell: (item: Booking) => (
        <Button variant="ghost" size="sm" onClick={() => setLocation(`/bookings/${item.id}`)}>
          <Eye className="w-4 h-4 mr-2" /> View
        </Button>
      )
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
        title="Bookings" 
        description="Monitor all scrap pickup bookings across the platform."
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

      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard title="Total Bookings" value={bookings.length} variant="blue" />
        <MetricCard title="Completed Pickups" value={bookings.filter(b => b.status === 'completed').length} variant="emerald" />
        <MetricCard title="In Progress" value={bookings.filter(b => b.status === 'in-progress').length} variant="amber" />
        <MetricCard title="Pending Assignment" value={bookings.filter(b => b.status === 'pending').length} variant="rose" />
      </div>

      <DataTable 
        data={filteredBookings}
        columns={columns}
        searchKey="bookingId"
        searchPlaceholder="Search by ID, customer, vendor..."
        actions={
          <Popover open={isFilterPanelOpen} onOpenChange={setFilterPanelOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm" className="h-9">
                <Filter className="mr-2 h-4 w-4" />
                Filters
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
              className="w-[360px] max-w-[calc(100vw-24px)] rounded-lg border bg-popover p-0 shadow-xl"
            >
              <div className="flex items-start justify-between border-b px-5 py-4">
                <div>
                  <h3 className="text-sm font-semibold text-foreground">Filter Bookings</h3>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">
                    Narrow the list by status, material, customer, vendor, date, or price.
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
                  <Field label="Status">
                    <select
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15"
                      value={filters.status}
                      onChange={(e) => setFilters((curr) => ({ ...curr, status: e.target.value }))}
                    >
                      <option value="">All statuses</option>
                      <option value="pending">Pending</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="in-progress">In-progress</option>
                      <option value="completed">Completed</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </Field>

                  <Field label="Material">
                    <select
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15"
                      value={filters.material}
                      onChange={(e) => setFilters((curr) => ({ ...curr, material: e.target.value }))}
                    >
                      <option value="">All materials</option>
                      {materialsList.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Customer">
                    <input
                      type="text"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                      value={filters.customerName}
                      onChange={(e) => setFilters((curr) => ({ ...curr, customerName: e.target.value }))}
                      placeholder="Name..."
                    />
                  </Field>

                  <Field label="Vendor">
                    <input
                      type="text"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                      value={filters.vendorName}
                      onChange={(e) => setFilters((curr) => ({ ...curr, vendorName: e.target.value }))}
                      placeholder="Name..."
                    />
                  </Field>
                </div>

                <Field label="Pickup Date">
                  <input
                    type="date"
                    className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/15"
                    value={filters.pickupDate}
                    onChange={(e) => setFilters((curr) => ({ ...curr, pickupDate: e.target.value }))}
                  />
                </Field>

                <div>
                  <div className="mb-2">
                    <p className="text-sm font-medium text-foreground">Estimated Price Range</p>
                    <p className="text-xs text-muted-foreground">Filter by minimum and/or maximum price.</p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="number"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                      value={filters.minPrice}
                      onChange={(e) => setFilters((curr) => ({ ...curr, minPrice: e.target.value }))}
                      placeholder="Minimum"
                    />
                    <input
                      type="number"
                      className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm outline-none transition-colors placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/15"
                      value={filters.maxPrice}
                      onChange={(e) => setFilters((curr) => ({ ...curr, maxPrice: e.target.value }))}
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
        onRowClick={(booking) => setLocation(`/bookings/${booking.id}`)}
      />
    </motion.div>
  );
}
