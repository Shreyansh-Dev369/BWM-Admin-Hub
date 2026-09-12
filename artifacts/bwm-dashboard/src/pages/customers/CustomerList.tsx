import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, DataTable, MetricCard } from '@/components/shared';
import { mockCustomers } from '@/mock/customers';
import { Customer } from '@/types';
import { AvatarWithFallback } from '@/components/shared/AvatarWithFallback';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import { Download, Filter, X, Building2, User, Plus, FileSpreadsheet } from 'lucide-react';
import { CustomerDrawer } from '@/features/customers/CustomerDrawer';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';

type FilterState = {
  status: string;
  customerType: string;
  location: string;
  minSpent: string;
  maxSpent: string;
  minBookings: string;
  maxBookings: string;
};

const initialFilters: FilterState = {
  status: '',
  customerType: '',
  location: '',
  minSpent: '',
  maxSpent: '',
  minBookings: '',
  maxBookings: '',
};

export function CustomerList() {
  const { toast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>(mockCustomers);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isFilterPanelOpen, setFilterPanelOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'all' | 'B2B' | 'B2C'>('all');
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(initialFilters);

  const locations = useMemo(() => {
    return Array.from(new Set(customers.map((c) => c.location).filter(Boolean))).sort();
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const minS = appliedFilters.minSpent === '' ? null : Number(appliedFilters.minSpent);
    const maxS = appliedFilters.maxSpent === '' ? null : Number(appliedFilters.maxSpent);
    const minB = appliedFilters.minBookings === '' ? null : Number(appliedFilters.minBookings);
    const maxB = appliedFilters.maxBookings === '' ? null : Number(appliedFilters.maxBookings);

    return customers.filter((customer) => {
      if (activeTab === 'B2B' && customer.customerType !== 'B2B') return false;
      if (activeTab === 'B2C' && customer.customerType !== 'B2C') return false;

      const matchesStatus = !appliedFilters.status || customer.status === appliedFilters.status;
      const matchesType = !appliedFilters.customerType || customer.customerType === appliedFilters.customerType;
      const matchesLocation = !appliedFilters.location || customer.location === appliedFilters.location;
      const matchesMinSpent = minS === null || customer.totalSpent >= minS;
      const matchesMaxSpent = maxS === null || customer.totalSpent <= maxS;
      const matchesMinBookings = minB === null || customer.totalBookings >= minB;
      const matchesMaxBookings = maxB === null || customer.totalBookings <= maxB;

      return (
        matchesStatus &&
        matchesType &&
        matchesLocation &&
        matchesMinSpent &&
        matchesMaxSpent &&
        matchesMinBookings &&
        matchesMaxBookings
      );
    });
  }, [customers, appliedFilters, activeTab]);

  const handleUpdateCustomer = (updated: Customer) => {
    setCustomers((current) => current.map((c) => (c.id === updated.id ? updated : c)));
    setSelectedCustomer(updated);
  };

  const handleExportCsv = () => {
    const headers = ['ID', 'Name', 'Type', 'Company', 'GSTIN', 'Email', 'Phone', 'Location', 'Bookings', 'TotalSpent', 'Status'];
    const rows = filteredCustomers.map(c => [
      `"${c.id}"`,
      `"${c.name}"`,
      `"${c.customerType}"`,
      `"${c.companyName || ''}"`,
      `"${c.gstNumber || ''}"`,
      `"${c.email}"`,
      `"${c.phone}"`,
      `"${c.location}"`,
      c.totalBookings,
      c.totalSpent,
      `"${c.status}"`
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'customers_directory.csv';
    link.click();
    toast({ title: 'Export Successful', description: `${filteredCustomers.length} customers exported.` });
  };

  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;

  const columns = [
    {
      header: 'Customer Details',
      accessorKey: 'name' as keyof Customer,
      sortable: true,
      cell: (item: Customer) => (
        <div className="flex items-center gap-3">
          <AvatarWithFallback name={item.name} color={item.avatarColor} className="w-9 h-9 rounded-lg shrink-0" />
          <div className="min-w-0">
            <div className="font-semibold text-foreground truncate">{item.name}</div>
            <div className="text-xs text-muted-foreground font-mono">{item.id} • {item.phone}</div>
          </div>
        </div>
      )
    },
    {
      header: 'Type',
      accessorKey: 'customerType' as keyof Customer,
      sortable: true,
      cell: (item: Customer) => (
        <span className={`rounded px-2 py-0.5 text-xs font-bold ${item.customerType === 'B2B' ? 'bg-indigo-500/10 text-indigo-600 border border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'}`}>
          {item.customerType || 'B2C'}
        </span>
      )
    },
    {
      header: 'Company / GST',
      cell: (item: Customer) => (
        <div>
          <div className="text-xs font-medium text-foreground">{item.companyName || '—'}</div>
          {item.gstNumber && <div className="text-[10px] text-muted-foreground font-mono">{item.gstNumber}</div>}
        </div>
      )
    },
    {
      header: 'Location',
      accessorKey: 'location' as keyof Customer,
      sortable: true,
    },
    {
      header: 'Total Bookings',
      accessorKey: 'totalBookings' as keyof Customer,
      sortable: true,
    },
    {
      header: 'Total Payout Volume',
      accessorKey: 'totalSpent' as keyof Customer,
      sortable: true,
      cell: (item: Customer) => <span className="font-semibold">{formatCurrency(item.totalSpent)}</span>
    },
    {
      header: 'Status',
      accessorKey: 'status' as keyof Customer,
      sortable: true,
      cell: (item: Customer) => <StatusBadge status={item.status} />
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
        title="User / Customer Management" 
        description="Directory of B2B Commercial entities and B2C Residential users placing scrap pickup bookings."
        actions={
          <Button variant="outline" onClick={handleExportCsv}>
            <Download className="mr-2 h-4 w-4 text-emerald-500" />
            Export Directory
          </Button>
        }
      />

      {/* Metric Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard title="Total Customers" value={customers.length} variant="purple" />
        <MetricCard
          title="B2B Enterprises"
          value={customers.filter((c) => c.customerType === 'B2B').length}
          variant="indigo"
        />
        <MetricCard
          title="B2C Residential"
          value={customers.filter((c) => c.customerType === 'B2C').length}
          variant="amber"
        />
        <MetricCard
          title="Active Users"
          value={customers.filter((c) => c.status === 'active').length}
          variant="emerald"
        />
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b pb-3">
        {[
          { id: 'all', label: `All Users (${customers.length})` },
          { id: 'B2B', label: `B2B Enterprise / Commercial (${customers.filter(c => c.customerType === 'B2B').length})` },
          { id: 'B2C', label: `B2C Residential (${customers.filter(c => c.customerType === 'B2C').length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
              activeTab === tab.id
                ? 'bg-primary text-primary-foreground shadow-sm'
                : 'bg-muted/50 text-muted-foreground hover:bg-muted hover:text-foreground'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <DataTable 
        data={filteredCustomers}
        columns={columns}
        searchKey="name"
        searchPlaceholder="Search customers by name, company, or phone..."
        onRowClick={(customer) => {
          setSelectedCustomer(customer);
          setDrawerOpen(true);
        }}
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

            <PopoverContent align="end" className="w-[360px] p-0 shadow-xl">
              <div className="flex items-center justify-between border-b px-4 py-3">
                <h4 className="text-sm font-semibold">Filter Users</h4>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setFilterPanelOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-4 space-y-3 text-xs max-h-[60vh] overflow-y-auto">
                <div>
                  <label className="font-semibold block mb-1">Status</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Location</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    value={filters.location}
                    onChange={(e) => setFilters({ ...filters, location: e.target.value })}
                  >
                    <option value="">All Locations</option>
                    {locations.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t p-3 bg-muted/20">
                <Button size="sm" variant="ghost" onClick={() => { setFilters(initialFilters); setAppliedFilters(initialFilters); }}>
                  Reset
                </Button>
                <Button size="sm" onClick={() => { setAppliedFilters(filters); setFilterPanelOpen(false); }}>
                  Apply
                </Button>
              </div>
            </PopoverContent>
          </Popover>
        }
      />

      <CustomerDrawer 
        customer={selectedCustomer} 
        isOpen={isDrawerOpen} 
        onClose={() => setDrawerOpen(false)} 
        onUpdateCustomer={handleUpdateCustomer}
      />
    </motion.div>
  );
}
