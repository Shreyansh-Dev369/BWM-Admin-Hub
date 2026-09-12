import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, DataTable, MetricCard } from '@/components/shared';
import { mockTransactions } from '@/mock/transactions';
import { Transaction } from '@/types';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import {
  Download,
  Filter,
  ArrowLeftRight,
  CheckCircle2,
  XCircle,
  X,
  CreditCard,
  Banknote,
  FileSpreadsheet
} from 'lucide-react';
import {
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  Tooltip,
  Legend
} from 'recharts';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';

const COLORS = ['#10b981', '#3b82f6', '#8b5cf6', '#f59e0b'];

type FilterState = {
  customerName: string;
  vendorName: string;
  paymentMode: string;
  paymentMethod: string;
  status: string;
  minAmount: string;
  maxAmount: string;
  startDate: string;
  endDate: string;
};

const initialFilters: FilterState = {
  customerName: '',
  vendorName: '',
  paymentMode: '',
  paymentMethod: '',
  status: '',
  minAmount: '',
  maxAmount: '',
  startDate: '',
  endDate: '',
};

export function TransactionList() {
  const { toast } = useToast();
  const [transactions, setTransactions] = useState<Transaction[]>(mockTransactions);
  const [activeTab, setActiveTab] = useState<'all' | 'Online' | 'Cash'>('all');
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(initialFilters);
  const [isFilterPanelOpen, setFilterPanelOpen] = useState(false);

  const filteredTransactions = useMemo(() => {
    const minAmt = appliedFilters.minAmount === '' ? null : Number(appliedFilters.minAmount);
    const maxAmt = appliedFilters.maxAmount === '' ? null : Number(appliedFilters.maxAmount);

    return transactions.filter((tx) => {
      // Payment Mode Quick Tab (Cash vs Online)
      const mode = tx.paymentMethod === 'cash' ? 'Cash' : 'Online';
      if (activeTab !== 'all' && mode !== activeTab) return false;

      const matchesCustomer =
        !appliedFilters.customerName ||
        tx.customerName.toLowerCase().includes(appliedFilters.customerName.toLowerCase());
      const matchesVendor =
        !appliedFilters.vendorName ||
        tx.vendorName.toLowerCase().includes(appliedFilters.vendorName.toLowerCase());
      const matchesMethod = !appliedFilters.paymentMethod || tx.paymentMethod === appliedFilters.paymentMethod;
      const matchesStatus = !appliedFilters.status || tx.status === appliedFilters.status;

      const amt = tx.amount;
      const matchesMinAmt = minAmt === null || amt >= minAmt;
      const matchesMaxAmt = maxAmt === null || amt <= maxAmt;

      let matchesDate = true;
      if (appliedFilters.startDate) {
        matchesDate = matchesDate && new Date(tx.date) >= new Date(appliedFilters.startDate + 'T00:00:00');
      }
      if (appliedFilters.endDate) {
        matchesDate = matchesDate && new Date(tx.date) <= new Date(appliedFilters.endDate + 'T23:59:59');
      }

      return (
        matchesCustomer &&
        matchesVendor &&
        matchesMethod &&
        matchesStatus &&
        matchesMinAmt &&
        matchesMaxAmt &&
        matchesDate
      );
    });
  }, [transactions, appliedFilters, activeTab]);

  const handleExportCsv = () => {
    const headers = ['TransactionID', 'Date', 'Customer', 'Vendor', 'Amount', 'PaymentMethod', 'PaymentMode', 'Status', 'Commission'];
    const rows = filteredTransactions.map(tx => [
      `"${tx.transactionId}"`,
      `"${tx.date}"`,
      `"${tx.customerName}"`,
      `"${tx.vendorName}"`,
      tx.amount,
      `"${tx.paymentMethod}"`,
      `"${tx.paymentMethod === 'cash' ? 'Cash' : 'Online'}"`,
      `"${tx.status}"`,
      tx.commission
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'transaction_ledger.csv';
    link.click();
    toast({ title: 'Transactions Exported', description: `${filteredTransactions.length} transaction records exported to CSV.` });
  };

  const totalVolume = filteredTransactions.reduce((acc, t) => acc + t.amount, 0);
  const onlineVolume = filteredTransactions.filter(t => t.paymentMethod !== 'cash').reduce((acc, t) => acc + t.amount, 0);
  const cashVolume = filteredTransactions.filter(t => t.paymentMethod === 'cash').reduce((acc, t) => acc + t.amount, 0);
  const totalCommission = filteredTransactions.reduce((acc, t) => acc + t.commission, 0);

  const activeFilterCount = Object.values(appliedFilters).filter(Boolean).length;

  const columns = [
    {
      header: 'Transaction ID',
      accessorKey: 'transactionId' as keyof Transaction,
      sortable: true,
      cell: (item: Transaction) => <span className="font-mono text-xs font-bold text-foreground">{item.transactionId}</span>
    },
    {
      header: 'Date & Time',
      accessorKey: 'date' as keyof Transaction,
      sortable: true,
      cell: (item: Transaction) => formatDate(item.date)
    },
    {
      header: 'Customer / Generator',
      accessorKey: 'customerName' as keyof Transaction,
      sortable: true,
    },
    {
      header: 'Vendor / Recycler',
      accessorKey: 'vendorName' as keyof Transaction,
      sortable: true,
    },
    {
      header: 'Amount',
      accessorKey: 'amount' as keyof Transaction,
      sortable: true,
      cell: (item: Transaction) => <span className="font-bold text-foreground">{formatCurrency(item.amount)}</span>
    },
    {
      header: 'Payment Mode',
      cell: (item: Transaction) => {
        const isCash = item.paymentMethod === 'cash';
        return (
          <span className={`px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1 w-fit ${
            isCash
              ? 'bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/20'
              : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20'
          }`}>
            {isCash ? <Banknote className="w-3 h-3" /> : <CreditCard className="w-3 h-3" />}
            {isCash ? 'Cash on Pickup' : `Online (${item.paymentMethod.toUpperCase()})`}
          </span>
        );
      }
    },
    {
      header: 'Commission',
      accessorKey: 'commission' as keyof Transaction,
      sortable: true,
      cell: (item: Transaction) => <span className="text-xs font-semibold text-primary">{formatCurrency(item.commission)}</span>
    },
    {
      header: 'Status',
      accessorKey: 'status' as keyof Transaction,
      sortable: true,
      cell: (item: Transaction) => <StatusBadge status={item.status} />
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
        title="Transaction History & Ledger" 
        description="Filter and export audit records of all Cash and Online scrap payment settlements."
        actions={
          <Button variant="outline" onClick={handleExportCsv}>
            <Download className="mr-2 h-4 w-4 text-emerald-500" />
            Export Ledger
          </Button>
        }
      />

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard title="Total Volume" value={formatCurrency(totalVolume)} icon={<ArrowLeftRight className="w-5 h-5" />} variant="indigo" />
        <MetricCard title="Online / UPI Clearing" value={formatCurrency(onlineVolume)} icon={<CreditCard className="w-5 h-5" />} variant="emerald" />
        <MetricCard title="Cash on Pickup" value={formatCurrency(cashVolume)} icon={<Banknote className="w-5 h-5" />} variant="amber" />
        <MetricCard title="Platform Commission" value={formatCurrency(totalCommission)} icon={<CheckCircle2 className="w-5 h-5" />} variant="purple" />
      </div>

      {/* Mode Filters (Cash vs Online) */}
      <div className="flex gap-2 border-b pb-3">
        {[
          { id: 'all', label: `All Payment Modes (${transactions.length})` },
          { id: 'Online', label: `Online Clearing - UPI / Bank / Wallet (${transactions.filter(t => t.paymentMethod !== 'cash').length})` },
          { id: 'Cash', label: `Cash on Pickup (${transactions.filter(t => t.paymentMethod === 'cash').length})` },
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

      {/* DataTable */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <DataTable 
          data={filteredTransactions}
          columns={columns}
          searchKey="transactionId"
          searchPlaceholder="Search by Transaction ID, Vendor, or Customer..."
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

              <PopoverContent align="end" className="w-[380px] p-0 shadow-xl">
                <div className="flex items-center justify-between border-b px-4 py-3">
                  <h4 className="text-sm font-semibold">Filter Ledger</h4>
                  <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setFilterPanelOpen(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                </div>

                <div className="p-4 space-y-3 text-xs max-h-[60vh] overflow-y-auto">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Customer</label>
                      <input
                        type="text"
                        className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        placeholder="Customer name"
                        value={filters.customerName}
                        onChange={(e) => setFilters({ ...filters, customerName: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Vendor</label>
                      <input
                        type="text"
                        className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        placeholder="Vendor name"
                        value={filters.vendorName}
                        onChange={(e) => setFilters({ ...filters, vendorName: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Payment Method</label>
                      <select
                        className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        value={filters.paymentMethod}
                        onChange={(e) => setFilters({ ...filters, paymentMethod: e.target.value })}
                      >
                        <option value="">All Methods</option>
                        <option value="UPI">UPI</option>
                        <option value="wallet">Wallet</option>
                        <option value="bank">Bank Transfer</option>
                        <option value="cash">Cash</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">Status</label>
                      <select
                        className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        value={filters.status}
                        onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                      >
                        <option value="">All Statuses</option>
                        <option value="success">Success</option>
                        <option value="pending">Pending</option>
                        <option value="failed">Failed</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="font-semibold block mb-1">Start Date</label>
                      <input
                        type="date"
                        className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        value={filters.startDate}
                        onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                      />
                    </div>
                    <div>
                      <label className="font-semibold block mb-1">End Date</label>
                      <input
                        type="date"
                        className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        value={filters.endDate}
                        onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex justify-end gap-2 border-t p-3 bg-muted/20">
                  <Button size="sm" variant="ghost" onClick={() => { setFilters(initialFilters); setAppliedFilters(initialFilters); }}>
                    Reset
                  </Button>
                  <Button size="sm" onClick={() => { setAppliedFilters(filters); setFilterPanelOpen(false); }}>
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
