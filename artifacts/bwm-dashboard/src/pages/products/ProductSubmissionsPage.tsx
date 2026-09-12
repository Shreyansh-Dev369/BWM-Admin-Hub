import { useState } from 'react';
import { useProductFormStore } from '@/hooks/useProductFormStore';
import { FormSubmission, SubmissionStatus } from '@/types/productFormBuilder';
import { PageHeader } from '@/components/shared/PageHeader';
import { MetricCard } from '@/components/shared/MetricCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import {
  Search, Download, Eye, FileText, CheckCircle2,
  Clock, XCircle, AlertCircle, Filter, Trash2,
  ShieldCheck, Package, Calendar
} from 'lucide-react';

const STATUS_CONFIG: Record<SubmissionStatus, { label: string; color: string; icon: any }> = {
  submitted: { label: 'Submitted', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20', icon: Clock },
  under_review: { label: 'Under Review', color: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/20', icon: AlertCircle },
  approved: { label: 'Approved', color: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20', icon: CheckCircle2 },
  rejected: { label: 'Rejected', color: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/20', icon: XCircle },
};

export function ProductSubmissionsPage() {
  const { toast } = useToast();
  const { submissions, products, categories, updateSubmissionStatus, deleteSubmission } = useProductFormStore();

  const [search, setSearch] = useState('');
  const [productFilter, setProductFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  // Submission Detail Modal
  const [selectedSubmission, setSelectedSubmission] = useState<FormSubmission | null>(null);
  const [modalStatus, setModalStatus] = useState<SubmissionStatus>('submitted');
  const [modalNotes, setModalNotes] = useState('');

  const filteredSubmissions = submissions.filter((sub) => {
    const matchesSearch =
      sub.id.toLowerCase().includes(search.toLowerCase()) ||
      sub.productName.toLowerCase().includes(search.toLowerCase()) ||
      sub.categoryName.toLowerCase().includes(search.toLowerCase()) ||
      (sub.userDetails?.name && sub.userDetails.name.toLowerCase().includes(search.toLowerCase())) ||
      (sub.userDetails?.vendorName && sub.userDetails.vendorName.toLowerCase().includes(search.toLowerCase()));

    const matchesProduct = productFilter === 'all' || sub.productId === productFilter;
    const matchesStatus = statusFilter === 'all' || sub.status === statusFilter;

    return matchesSearch && matchesProduct && matchesStatus;
  });

  const totalSubmitted = submissions.filter((s) => s.status === 'submitted').length;
  const totalUnderReview = submissions.filter((s) => s.status === 'under_review').length;
  const totalApproved = submissions.filter((s) => s.status === 'approved').length;

  const handleOpenDetail = (sub: FormSubmission) => {
    setSelectedSubmission(sub);
    setModalStatus(sub.status);
    setModalNotes(sub.notes || '');
  };

  const handleSaveStatus = () => {
    if (selectedSubmission) {
      updateSubmissionStatus(selectedSubmission.id, modalStatus, modalNotes);
      setSelectedSubmission({ ...selectedSubmission, status: modalStatus, notes: modalNotes });
      toast({
        title: 'Status Updated',
        description: `Submission ${selectedSubmission.id} status updated to ${modalStatus}.`,
      });
    }
  };

  const handleExportCSV = () => {
    if (submissions.length === 0) {
      toast({ title: 'No Data', description: 'No submissions available to export.', variant: 'destructive' });
      return;
    }

    const headers = ['Submission ID', 'Product', 'Category', 'Form Version', 'Submitter Name', 'Vendor', 'Status', 'Submitted At'];
    const rows = submissions.map((s) => [
      s.id,
      `"${s.productName}"`,
      `"${s.categoryName}"`,
      s.formVersion,
      `"${s.userDetails?.name || ''}"`,
      `"${s.userDetails?.vendorName || ''}"`,
      s.status,
      `"${new Date(s.submittedAt).toLocaleString()}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `bwm_product_submissions_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();

    toast({ title: 'Export Complete', description: 'Downloaded submissions CSV archive.' });
  };

  return (
    <div className="space-y-6">
      
      {/* Top Header Strip */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <PageHeader
            title="Dynamic Form Submissions"
            description="Audit, filter, and inspect user submitted product assessment forms with historical schema snapshots."
          />
        </div>

        <Button
          onClick={handleExportCSV}
          variant="outline"
          className="gap-2 font-bold rounded-xl h-10 px-4 shrink-0 border-border"
        >
          <Download className="w-4 h-4 text-primary" /> Export CSV Log
        </Button>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Submissions"
          value={submissions.length}
          trend="up"
          change={18}
        />
        <MetricCard
          title="New Submissions"
          value={totalSubmitted}
          trend="up"
          change={5}
        />
        <MetricCard
          title="Under Review"
          value={totalUnderReview}
          trend="neutral"
          change={0}
        />
        <MetricCard
          title="Approved Audits"
          value={totalApproved}
          trend="up"
          change={12}
        />
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-card border rounded-2xl p-4 shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute left-3 top-3 text-muted-foreground" />
          <Input
            placeholder="Search by ID, submitter, product or category..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-background rounded-xl h-10 text-xs"
          />
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Select value={productFilter} onValueChange={setProductFilter}>
            <SelectTrigger className="w-44 bg-background rounded-xl h-10 text-xs">
              <SelectValue placeholder="Product Filter" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="all">All Products</SelectItem>
              {products.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  {p.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-36 bg-background rounded-xl h-10 text-xs">
              <SelectValue placeholder="Status Filter" />
            </SelectTrigger>
            <SelectContent className="rounded-xl">
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="submitted">Submitted</SelectItem>
              <SelectItem value="under_review">Under Review</SelectItem>
              <SelectItem value="approved">Approved</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Submissions Table / Cards */}
      <div className="bg-card border rounded-3xl overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-muted/40 border-b text-[11px] uppercase font-bold text-muted-foreground tracking-wider">
              <tr>
                <th className="p-4 pl-6">Submission ID</th>
                <th className="p-4">Product & Category</th>
                <th className="p-4">Submitter & Vendor</th>
                <th className="p-4">Form Version</th>
                <th className="p-4">Timestamp</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-12 text-center text-muted-foreground text-xs">
                    No submissions found matching the criteria.
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((sub) => {
                  const statusConf = STATUS_CONFIG[sub.status] || STATUS_CONFIG.submitted;
                  const StatusIcon = statusConf.icon;

                  return (
                    <tr key={sub.id} className="hover:bg-muted/20 transition-colors group">
                      <td className="p-4 pl-6 font-mono font-bold text-foreground">
                        {sub.id}
                      </td>

                      <td className="p-4 space-y-0.5">
                        <strong className="text-foreground block">{sub.productName}</strong>
                        <span className="text-muted-foreground text-[11px]">{sub.categoryName}</span>
                      </td>

                      <td className="p-4 space-y-0.5">
                        <span className="text-foreground font-semibold block">{sub.userDetails?.name || 'Anonymous'}</span>
                        <span className="text-muted-foreground text-[11px]">{sub.userDetails?.vendorName || 'Independent'}</span>
                      </td>

                      <td className="p-4 font-mono text-muted-foreground">
                        v{sub.formVersion}
                      </td>

                      <td className="p-4 text-muted-foreground">
                        {new Date(sub.submittedAt).toLocaleDateString()} at {new Date(sub.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </td>

                      <td className="p-4">
                        <Badge
                          variant="outline"
                          className={cn('text-[10px] font-bold uppercase gap-1 px-2 py-0.5 rounded-full border', statusConf.color)}
                        >
                          <StatusIcon className="w-3 h-3" />
                          {statusConf.label}
                        </Badge>
                      </td>

                      <td className="p-4 pr-6 text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleOpenDetail(sub)}
                          className="h-8 text-xs font-bold gap-1 rounded-xl"
                        >
                          <Eye className="w-3.5 h-3.5" /> View
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Submission Detail Modal */}
      {selectedSubmission && (
        <Dialog open={Boolean(selectedSubmission)} onOpenChange={(open) => !open && setSelectedSubmission(null)}>
          <DialogContent className="max-w-3xl max-h-[88vh] overflow-y-auto rounded-3xl">
            <DialogHeader className="border-b pb-3 space-y-1">
              <div className="flex items-center justify-between">
                <DialogTitle className="text-base font-bold flex items-center gap-2">
                  <FileText className="w-4 h-4 text-primary" />
                  Submission Audit Record ({selectedSubmission.id})
                </DialogTitle>
                <Badge variant="outline" className="font-mono text-xs">
                  Version v{selectedSubmission.formVersion}
                </Badge>
              </div>
              <DialogDescription className="text-xs">
                Historical snapshot of field values and schema configuration as submitted.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-5 py-2 text-xs">
              
              {/* Product & Submitter Banner */}
              <div className="grid grid-cols-2 gap-3 p-4 bg-muted/20 border rounded-2xl">
                <div>
                  <span className="text-[11px] text-muted-foreground block">Product & Category</span>
                  <strong className="text-foreground text-sm">{selectedSubmission.productName} → {selectedSubmission.categoryName}</strong>
                </div>
                <div>
                  <span className="text-[11px] text-muted-foreground block">Submitted By</span>
                  <strong className="text-foreground">{selectedSubmission.userDetails?.name} ({selectedSubmission.userDetails?.email})</strong>
                  <span className="text-muted-foreground block text-[11px]">{selectedSubmission.userDetails?.vendorName}</span>
                </div>
              </div>

              {/* Status Update Strip */}
              <div className="p-4 bg-card border rounded-2xl space-y-3">
                <Label className="font-bold text-xs">Review & Verification Status</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Select value={modalStatus} onValueChange={(val: any) => setModalStatus(val)}>
                    <SelectTrigger className="text-xs rounded-xl h-9 bg-background">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-xl">
                      <SelectItem value="submitted">Submitted (Pending)</SelectItem>
                      <SelectItem value="under_review">Under Review</SelectItem>
                      <SelectItem value="approved">Approved & Verified</SelectItem>
                      <SelectItem value="rejected">Rejected / Invalid</SelectItem>
                    </SelectContent>
                  </Select>

                  <Input
                    placeholder="Audit notes or inspection remarks..."
                    value={modalNotes}
                    onChange={(e) => setModalNotes(e.target.value)}
                    className="text-xs rounded-xl h-9 bg-background"
                  />
                </div>
              </div>

              {/* Captured Field Values (Rendered against Schema Snapshot) */}
              <div className="space-y-3">
                <Label className="font-bold text-xs uppercase tracking-wider text-muted-foreground">
                  Submitted Field Values ({Object.keys(selectedSubmission.values).length} values)
                </Label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {selectedSubmission.fieldsSnapshot
                    .filter((f) => !['heading', 'paragraph', 'divider'].includes(f.type))
                    .map((field) => {
                      const val = selectedSubmission.values[field.key];
                      return (
                        <div key={field.id} className="p-3 bg-muted/15 border rounded-xl space-y-1">
                          <span className="text-[11px] text-muted-foreground font-semibold block truncate">
                            {field.label}
                          </span>
                          <strong className="text-xs text-foreground block font-mono">
                            {val !== undefined && val !== null && val !== '' ? String(val) : '— (Empty)'}
                          </strong>
                        </div>
                      );
                    })}
                </div>
              </div>

            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-3 border-t">
              <Button variant="outline" onClick={() => setSelectedSubmission(null)} className="rounded-xl">
                Close
              </Button>
              <Button onClick={handleSaveStatus} className="bg-primary text-primary-foreground font-bold rounded-xl">
                Update Status & Notes
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

    </div>
  );
}
