import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, DataTable, MetricCard } from '@/components/shared';
import { mockVendors } from '@/mock/vendors';
import { Vendor } from '@/types';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import {
  Wallet,
  ArrowDownRight,
  ArrowUpRight,
  Lock,
  Plus,
  Minus,
  Activity,
  ShieldCheck,
  History,
  AlertTriangle,
  Send,
  Building2,
  Percent,
  Coins
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { useToast } from '@/hooks/use-toast';
import { useLocation } from 'wouter';

const balanceHistoryData = [
  { day: 'Mon', balance: 450000 },
  { day: 'Tue', balance: 480000 },
  { day: 'Wed', balance: 420000 },
  { day: 'Thu', balance: 510000 },
  { day: 'Fri', balance: 543210 },
  { day: 'Sat', balance: 530000 },
  { day: 'Sun', balance: 560000 },
];

export function WalletDashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [vendors, setVendors] = useState<Vendor[]>(mockVendors);
  const [rechargeOpen, setRechargeOpen] = useState(false);
  const [deductOpen, setDeductOpen] = useState(false);
  const [depositOpen, setDepositOpen] = useState(false);
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [reasonInput, setReasonInput] = useState('');
  const [depositChangeInput, setDepositChangeInput] = useState('');
  const [lowBalanceFilter, setLowBalanceFilter] = useState(false);

  const totalBalance = vendors.reduce((acc, v) => acc + v.walletBalance, 0);
  const totalSecurityDeposit = vendors.reduce((acc, v) => acc + (v.securityDeposit || 0), 0);
  const lowBalanceVendors = vendors.filter((v) => (v.walletBalance || 0) < 5000);

  const filteredVendors = lowBalanceFilter
    ? vendors.filter((v) => (v.walletBalance || 0) < 5000)
    : vendors;

  const handleDepositFunds = () => {
    if (!selectedVendor || !amountInput) return;
    const added = Number(amountInput);
    if (isNaN(added) || added <= 0) return;

    setVendors(
      vendors.map((v) =>
        v.id === selectedVendor.id
          ? { ...v, walletBalance: v.walletBalance + added }
          : v
      )
    );
    setRechargeOpen(false);
    setAmountInput('');
    toast({
      title: 'Funds Credited',
      description: `${formatCurrency(added)} added to ${selectedVendor.name}'s wallet.`
    });
  };

  const handleDeductFunds = () => {
    if (!selectedVendor || !amountInput) return;
    const deducted = Number(amountInput);
    if (isNaN(deducted) || deducted <= 0) return;

    setVendors(
      vendors.map((v) =>
        v.id === selectedVendor.id
          ? { ...v, walletBalance: Math.max(0, v.walletBalance - deducted) }
          : v
      )
    );
    setDeductOpen(false);
    setAmountInput('');
    toast({
      title: 'Funds Deducted',
      description: `${formatCurrency(deducted)} deducted from ${selectedVendor.name}. Reason: ${reasonInput || 'Manual adjustment'}`,
      variant: 'destructive'
    });
  };

  const handleUpdateSecurityDeposit = () => {
    if (!selectedVendor || !depositChangeInput) return;
    const newDeposit = Number(depositChangeInput);
    if (isNaN(newDeposit) || newDeposit < 0) return;

    setVendors(
      vendors.map((v) =>
        v.id === selectedVendor.id
          ? { ...v, securityDeposit: newDeposit }
          : v
      )
    );
    setDepositOpen(false);
    setDepositChangeInput('');
    toast({
      title: 'Security Deposit Updated',
      description: `Security deposit for ${selectedVendor.name} set to ${formatCurrency(newDeposit)}.`
    });
  };

  const handleSendLowBalanceAlert = (vendor: Vendor) => {
    toast({
      title: 'Low Balance Notification Dispatched',
      description: `SMS and Portal alert sent to ${vendor.name} (Current Balance: ${formatCurrency(vendor.walletBalance)}).`
    });
  };

  const columns = [
    {
      header: 'Vendor Details',
      accessorKey: 'name' as keyof Vendor,
      sortable: true,
      cell: (item: Vendor) => (
        <div>
          <div className="font-semibold text-foreground">{item.name}</div>
          <div className="text-xs text-muted-foreground font-mono">{item.id} • {item.vendorType}</div>
        </div>
      )
    },
    {
      header: 'Available Balance',
      accessorKey: 'walletBalance' as keyof Vendor,
      sortable: true,
      cell: (item: Vendor) => {
        const isLow = (item.walletBalance || 0) < 5000;
        return (
          <div className="flex items-center gap-2">
            <span className={`font-bold text-sm ${isLow ? 'text-amber-600' : 'text-foreground'}`}>
              {formatCurrency(item.walletBalance)}
            </span>
            {isLow && (
              <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/15 text-amber-600 border border-amber-500/30 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" /> Low
              </span>
            )}
          </div>
        );
      }
    },
    {
      header: 'Security Deposit Held',
      accessorKey: 'securityDeposit' as keyof Vendor,
      sortable: true,
      cell: (item: Vendor) => (
        <span className="font-semibold text-emerald-600 text-xs">
          {formatCurrency(item.securityDeposit || 0)}
        </span>
      )
    },
    {
      header: 'Status',
      accessorKey: 'status' as keyof Vendor,
      cell: (item: Vendor) => <StatusBadge status={item.status} />
    },
    {
      header: 'Wallet Actions',
      cell: (item: Vendor) => (
        <div className="flex gap-1.5 justify-end">
          {(item.walletBalance || 0) < 5000 && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs text-amber-600 border-amber-300 hover:bg-amber-50"
              onClick={() => handleSendLowBalanceAlert(item)}
            >
              <Send className="w-3 h-3 mr-1" /> Alert
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs text-emerald-600 border-emerald-200 hover:bg-emerald-50"
            onClick={() => { setSelectedVendor(item); setRechargeOpen(true); }}
          >
            <Plus className="w-3 h-3 mr-1" /> Add
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs text-rose-600 border-rose-200 hover:bg-rose-50"
            onClick={() => { setSelectedVendor(item); setDeductOpen(true); }}
          >
            <Minus className="w-3 h-3 mr-1" /> Deduct
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 text-xs text-blue-600 border-blue-200 hover:bg-blue-50"
            onClick={() => { setSelectedVendor(item); setDepositChangeInput(String(item.securityDeposit || 0)); setDepositOpen(true); }}
          >
            <Lock className="w-3 h-3 mr-1" /> Deposit
          </Button>
        </div>
      )
    }
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 max-w-7xl mx-auto"
    >
      <PageHeader 
        title="Wallet & Security Deposit Management" 
        description="Monitor vendor wallet balances, security deposit reserves, low balance alerts, and commission reconciliations."
        actions={
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => setLocation('/commission')}>
              <Percent className="w-4 h-4 mr-1.5 text-primary" /> Commission Tracking
            </Button>
            <Button variant="outline" onClick={() => setLocation('/transactions')}>
              <History className="w-4 h-4 mr-1.5" /> Transaction Ledger
            </Button>
          </div>
        }
      />

      {/* Top Banner for Low Balance Alert */}
      {lowBalanceVendors.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground">
                Wallet Alert: {lowBalanceVendors.length} Vendor(s) Below Minimum Balance Threshold (&lt; ₹5,000)
              </h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Low balance vendors risk order assignment pauses until their wallet is topped up.
              </p>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button
              size="sm"
              variant={lowBalanceFilter ? 'default' : 'outline'}
              className="text-xs h-8"
              onClick={() => setLowBalanceFilter(!lowBalanceFilter)}
            >
              {lowBalanceFilter ? 'Show All Vendors' : 'Filter Low Balance'}
            </Button>
            <Button
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs h-8"
              onClick={() => toast({ title: 'Bulk Alerts Sent', description: `Notifications dispatched to all ${lowBalanceVendors.length} low balance vendors.` })}
            >
              <Send className="w-3.5 h-3.5 mr-1" /> Notify All
            </Button>
          </div>
        </div>
      )}

      {/* Top Main Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Massive Balance Card */}
        <div className="lg:col-span-1 bg-gradient-to-br from-emerald-600 via-teal-600 to-indigo-700 text-white rounded-3xl p-7 flex flex-col justify-between shadow-[0_0_35px_rgba(16,185,129,0.35)] relative overflow-hidden border border-emerald-400/30">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
            <Wallet className="w-44 h-44 -mr-10 -mt-10" />
          </div>
          <div>
            <div className="flex items-center gap-2 mb-2 text-primary-foreground/80 font-medium text-xs">
              <ShieldCheck className="w-4 h-4" /> Total Platform Liquidity
            </div>
            <h1 className="text-4xl font-black tracking-tight mb-2 drop-shadow-sm">
              {formatCurrency(totalBalance)}
            </h1>
            <div className="inline-flex items-center px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-medium">
              <Activity className="w-3.5 h-3.5 mr-1.5" /> Healthy Liquidity Status
            </div>
          </div>
          
          <div className="mt-8 grid grid-cols-2 gap-3">
            <div className="bg-white/10 rounded-xl p-3.5 backdrop-blur-sm border border-white/20">
              <p className="text-[10px] text-primary-foreground/70 mb-1 uppercase tracking-wider font-semibold">Security Deposits</p>
              <p className="text-lg font-bold">{formatCurrency(totalSecurityDeposit)}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3.5 backdrop-blur-sm border border-white/20">
              <p className="text-[10px] text-primary-foreground/70 mb-1 uppercase tracking-wider font-semibold">Low Balance Accounts</p>
              <p className="text-lg font-bold">{lowBalanceVendors.length} Vendors</p>
            </div>
          </div>
        </div>

        {/* Balance Trend Chart */}
        <div className="lg:col-span-2 bg-card border border-border rounded-2xl p-6 shadow-sm">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-base font-bold text-foreground">Liquidity & Settlement Trend</h3>
              <p className="text-xs text-muted-foreground">Aggregate vendor balances and daily clearing volume.</p>
            </div>
            <span className="text-xs font-medium bg-muted px-2.5 py-1 rounded-lg">Last 7 Days</span>
          </div>
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={balanceHistoryData} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={(val) => `₹${valueToK(val)}`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'hsl(var(--card))', borderRadius: '8px', border: '1px solid hsl(var(--border))' }}
                  formatter={(value: number) => [formatCurrency(value), 'Balance']}
                />
                <Area type="monotone" dataKey="balance" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorBalance)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Datatable */}
      <div className="bg-card border border-border rounded-xl shadow-sm overflow-hidden">
        <div className="p-5 border-b border-border bg-muted/20 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-foreground">Vendor Accounts & Deposit Ledger</h3>
            <p className="text-xs text-muted-foreground">Manage individual vendor available balances, deposits, and add/deduct transactions.</p>
          </div>
          {lowBalanceFilter && (
            <span className="text-xs font-bold text-amber-600 bg-amber-500/15 px-2.5 py-1 rounded-full border border-amber-500/30">
              Showing Low Balance Accounts Only ({lowBalanceVendors.length})
            </span>
          )}
        </div>
        <div className="p-4">
          <DataTable 
            data={filteredVendors}
            columns={columns}
            searchKey="name"
            searchPlaceholder="Search vendor ledger..."
          />
        </div>
      </div>

      {/* Deposit Funds Dialog */}
      <Dialog open={rechargeOpen} onOpenChange={setRechargeOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Add / Deposit Funds</DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-4 text-xs">
            <div className="bg-muted/50 p-3 rounded-lg border">
              <p className="text-muted-foreground mb-0.5">Target Account</p>
              <p className="text-sm font-bold text-foreground">{selectedVendor?.name}</p>
            </div>
            <div>
              <label className="font-semibold block mb-1">Deposit Amount (₹)</label>
              <input
                type="number"
                className="w-full h-10 p-2.5 text-base font-bold border border-border rounded-lg bg-background outline-none focus:border-primary"
                placeholder="0.00"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Payment Reference / Bank Transaction ID</label>
              <input
                type="text"
                className="w-full h-9 p-2 text-xs border border-border rounded-lg bg-background outline-none focus:border-primary"
                placeholder="e.g. UTR / NEFT / IMPS Reference"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setRechargeOpen(false)}>Cancel</Button>
            <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={handleDepositFunds}>Confirm Credit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Deduct Funds Dialog */}
      <Dialog open={deductOpen} onOpenChange={setDeductOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="text-destructive">Deduct Funds / Charge Penalty</DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-4 text-xs">
            <div className="bg-rose-500/10 text-rose-900 dark:text-rose-200 p-3 rounded-lg border border-rose-500/20">
              <p className="text-[11px] opacity-80">Available Balance: {selectedVendor ? formatCurrency(selectedVendor.walletBalance) : ''}</p>
            </div>
            <div>
              <label className="font-semibold block mb-1">Deduction Amount (₹)</label>
              <input
                type="number"
                className="w-full h-10 p-2.5 text-base font-bold border border-rose-300 rounded-lg bg-background outline-none focus:border-rose-500"
                placeholder="0.00"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Reason for Deduction</label>
              <select
                className="w-full h-9 p-2 text-xs border border-border rounded-lg bg-background outline-none focus:border-primary"
                value={reasonInput}
                onChange={(e) => setReasonInput(e.target.value)}
              >
                <option value="Pickup Cancellation Penalty">Pickup Cancellation Penalty</option>
                <option value="Weight Discrepancy Adjustment">Weight Discrepancy Adjustment</option>
                <option value="Customer Refund Recovery">Customer Refund Recovery</option>
                <option value="Manual Accounting Correction">Manual Accounting Correction</option>
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDeductOpen(false)}>Cancel</Button>
            <Button size="sm" variant="destructive" onClick={handleDeductFunds}>Confirm Deduction</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Security Deposit Management Dialog */}
      <Dialog open={depositOpen} onOpenChange={setDepositOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-blue-600" />
              Security Deposit Management
            </DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-4 text-xs">
            <div className="bg-blue-500/10 p-3 rounded-lg border border-blue-500/20">
              <p className="text-muted-foreground mb-0.5">Vendor Account</p>
              <p className="text-sm font-bold text-foreground">{selectedVendor?.name}</p>
              <p className="text-xs text-blue-600 font-semibold mt-1">Current Held Deposit: {formatCurrency(selectedVendor?.securityDeposit || 0)}</p>
            </div>
            <div>
              <label className="font-semibold block mb-1">New Security Deposit Amount (₹)</label>
              <input
                type="number"
                className="w-full h-10 p-2.5 text-base font-bold border border-border rounded-lg bg-background outline-none focus:border-primary"
                value={depositChangeInput}
                onChange={(e) => setDepositChangeInput(e.target.value)}
              />
              <p className="text-[11px] text-muted-foreground mt-1">Held deposits serve as collateral against unfulfilled or disputed pickups.</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setDepositOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleUpdateSecurityDeposit}>Update Deposit</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

function valueToK(val: number) {
  if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
  return val.toString();
}