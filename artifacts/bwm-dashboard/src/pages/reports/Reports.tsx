import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PageHeader, MetricCard, TimeRangeSelector } from '@/components/shared';
import { useTimeRange } from '@/context/TimeRangeContext';
import { Button } from '@/components/ui/button';
import {
  FileBarChart,
  Download,
  Calendar,
  Users,
  Store,
  ArrowLeftRight,
  Percent,
  FilePlus,
  Loader2,
  Share2,
  Printer,
  ChevronDown,
  Coins,
  Truck,
  Clock,
  TrendingUp,
  AlertCircle
} from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { formatCurrency } from '@/lib/formatters';

const CORE_REPORTS = [
  {
    id: 'revenue',
    title: 'Revenue Reports',
    category: 'Financial Intelligence',
    description: 'Breakdown of gross scrap transaction volume, settled platform commissions, GST deductions, and net margins across hubs.',
    icon: FileBarChart,
    color: 'text-emerald-600',
    bg: 'bg-emerald-500/10',
    kpi: '₹4,58,290 YTD',
    lastGenerated: 'Today, 09:00 AM'
  },
  {
    id: 'vendor_performance',
    title: 'Vendor Performance Matrix',
    category: 'Operations & SLA',
    description: 'Detailed analytics on vendor pickup fulfillment, completion rate %, cancellation frequencies, turnaround time, and customer ratings.',
    icon: Store,
    color: 'text-blue-600',
    bg: 'bg-blue-500/10',
    kpi: '94.2% Avg Completion',
    lastGenerated: 'Today, 08:30 AM'
  },
  {
    id: 'daily_collections',
    title: 'Daily Collections Report',
    category: 'Logistics & Volume',
    description: 'Daily scrap collected in metric tons and daily cash vs online revenue collection tally across all city zones.',
    icon: Truck,
    color: 'text-amber-600',
    bg: 'bg-amber-500/10',
    kpi: '14.8 Tons Today',
    lastGenerated: '15 mins ago'
  },
  {
    id: 'pending_payments',
    title: 'Pending Payments & Payouts',
    category: 'Reconciliation',
    description: 'Audit report of outstanding vendor payout releases, pending commission dues, blocked deposits, and customer refunds.',
    icon: Clock,
    color: 'text-rose-600',
    bg: 'bg-rose-500/10',
    kpi: '₹48,500 Pending',
    lastGenerated: '1 hour ago'
  },
  {
    id: 'commission_ledger',
    title: 'Commission Tracking & Reconciliation',
    category: 'Accounting',
    description: 'Reconciles 5% standard and custom enterprise commission percentages credited to the platform treasury.',
    icon: Percent,
    color: 'text-purple-600',
    bg: 'bg-purple-500/10',
    kpi: '₹22,914 Accrued',
    lastGenerated: 'Yesterday'
  },
  {
    id: 'transactions_audit',
    title: 'Transaction & Settlement Ledger',
    category: 'Banking & Audit',
    description: 'Complete end-to-end ledger of digital payments, UPI references, and cash receipts.',
    icon: ArrowLeftRight,
    color: 'text-cyan-600',
    bg: 'bg-cyan-500/10',
    kpi: '1,248 Transactions',
    lastGenerated: 'Just now'
  }
];

export function Reports() {
  const { toast } = useToast();
  const { timeRange, getMultiplier } = useTimeRange();
  const mult = getMultiplier();
  const [generateModalOpen, setGenerateModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [exportFormat, setExportFormat] = useState('PDF Document (.pdf)');
  const [reportTimeRange, setReportTimeRange] = useState('Last 30 Days');

  const scaledRevenue = Math.round(458290 * mult);
  const scaledCollections = (14.8 * Math.max(0.05, mult)).toFixed(1);

  const handleDownload = (reportTitle: string, format: string) => {
    toast({
      title: "Downloading Report",
      description: `Downloading "${reportTitle}" in ${format} format...`,
    });
  };

  const handleGenerate = (reportId: string) => {
    setSelectedReport(reportId);
    setGenerateModalOpen(true);
  };

  const confirmGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      setGenerateModalOpen(false);
      const rep = CORE_REPORTS.find(r => r.id === selectedReport);
      toast({
        title: 'Report Generated Successfully',
        description: `"${rep?.title}" (${timeRange}) generated as ${exportFormat}.`
      });
    }, 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 max-w-7xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader 
          title="Reports & Analytics Hub" 
          description="Comprehensive business intelligence reports: Revenue, Vendor Performance, Daily Collections, and Pending Payments."
        />
        <TimeRangeSelector id="reports-time-selector" />
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <MetricCard title={`Revenue (${timeRange})`} value={formatCurrency(scaledRevenue)} icon={<FileBarChart className="w-5 h-5" />} variant="emerald" />
        <MetricCard title={`Collections (${timeRange})`} value={`${scaledCollections} Tons`} icon={<Truck className="w-5 h-5" />} variant="amber" />
        <MetricCard title="Vendor Completion Rate" value="94.2%" icon={<Store className="w-5 h-5" />} variant="blue" />
        <MetricCard title="Pending Payouts" value={formatCurrency(48500)} icon={<Clock className="w-5 h-5" />} variant="rose" />
      </div>

      {/* Report Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {CORE_REPORTS.map((report, idx) => (
          <motion.div
            key={report.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.08 }}
            className="group bg-card border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between hover:border-primary/40"
          >
            <div>
              <div className="flex justify-between items-start mb-4">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${report.bg} ${report.color}`}>
                  <report.icon className="w-6 h-6" />
                </div>
                <span className="text-[11px] font-bold text-primary bg-primary/10 px-2.5 py-1 rounded-full">
                  {report.kpi}
                </span>
              </div>
              
              <div className="mb-4">
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground block mb-1">
                  {report.category}
                </span>
                <h3 className="font-bold text-base text-foreground mb-1.5 group-hover:text-primary transition-colors">
                  {report.title}
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {report.description}
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border mt-auto">
              <div className="flex items-center justify-between text-[11px] text-muted-foreground">
                <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Updated:</span>
                <span className="font-semibold text-foreground">{report.lastGenerated}</span>
              </div>
              
              <div className="grid grid-cols-2 gap-2">
                <Button 
                  onClick={() => handleGenerate(report.id)}
                  variant="outline" 
                  size="sm"
                  className="w-full text-xs font-semibold"
                >
                  Configure
                </Button>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button 
                      size="sm"
                      className="w-full bg-primary/10 text-primary hover:bg-primary/20 shadow-none text-xs font-semibold"
                    >
                      <Download className="w-3.5 h-3.5 mr-1.5" /> Export
                      <ChevronDown className="ml-1 w-3 h-3" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-40 text-xs">
                    <DropdownMenuItem onClick={() => handleDownload(report.title, 'PDF')}>
                      <Download className="mr-2 h-3.5 w-3.5 text-rose-500" />
                      PDF Document
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDownload(report.title, 'Excel')}>
                      <Download className="mr-2 h-3.5 w-3.5 text-blue-500" />
                      Excel Sheet
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => handleDownload(report.title, 'CSV')}>
                      <Download className="mr-2 h-3.5 w-3.5 text-emerald-500" />
                      CSV Raw Data
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Configuration Dialog */}
      <Dialog open={generateModalOpen} onOpenChange={setGenerateModalOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle>Configure Report Parameters</DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-4 text-xs">
            <p className="text-muted-foreground">
              Select date ranges, hubs, and formats for <strong className="text-foreground">{CORE_REPORTS.find(r => r.id === selectedReport)?.title}</strong>.
            </p>
            
            <div className="space-y-3">
              <div>
                <label className="font-semibold block mb-1">Time Period</label>
                <select
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                  value={reportTimeRange}
                  onChange={(e) => setReportTimeRange(e.target.value)}
                >
                  <option value="Today">Today's Collections</option>
                  <option value="Last 7 Days">Last 7 Days</option>
                  <option value="Last 30 Days">Last 30 Days</option>
                  <option value="This Quarter (Q3)">This Quarter (Q3)</option>
                  <option value="Year to Date">Year to Date (2026)</option>
                </select>
              </div>
              
              <div>
                <label className="font-semibold block mb-1">Export File Format</label>
                <select
                  className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value)}
                >
                  <option value="PDF Document (.pdf)">PDF Executive Report (.pdf)</option>
                  <option value="Excel Spreadsheet (.xlsx)">Excel Financial Spreadsheet (.xlsx)</option>
                  <option value="CSV Raw Data (.csv)">CSV Raw Dataset (.csv)</option>
                </select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setGenerateModalOpen(false)} disabled={isGenerating}>Cancel</Button>
            <Button size="sm" onClick={confirmGenerate} disabled={isGenerating} className="min-w-24">
              {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Generate & Download'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
