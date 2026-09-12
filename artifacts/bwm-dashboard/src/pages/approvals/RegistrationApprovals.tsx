import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader, DataTable, MetricCard } from '@/components/shared';
import { mockRegistrations } from '@/mock/registrations';
import { RegistrationRequest, VendorDocument } from '@/types';
import { Button } from '@/components/ui/button';
import {
  FileCheck2,
  CheckCircle2,
  XCircle,
  Clock,
  Building2,
  User,
  FileText,
  Eye,
  Send,
  Check,
  X,
  AlertCircle,
  KeyRound,
  BellRing
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog';
import { formatDate } from '@/lib/formatters';
import { useToast } from '@/hooks/use-toast';

export function RegistrationApprovals() {
  const { toast } = useToast();
  const [requests, setRequests] = useState<RegistrationRequest[]>(mockRegistrations);
  const [selectedRequest, setSelectedRequest] = useState<RegistrationRequest | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [activeTab, setActiveTab] = useState<'pending' | 'approved' | 'rejected' | 'all'>('pending');

  const filteredRequests = requests.filter((r) => {
    if (activeTab === 'pending') return r.status === 'pending';
    if (activeTab === 'approved') return r.status === 'approved';
    if (activeTab === 'rejected') return r.status === 'rejected';
    return true;
  });

  const handleApprove = (req: RegistrationRequest) => {
    const loginId = req.generatedLoginId || `LOGIN_${req.name.slice(0, 4).toUpperCase()}_${Date.now().toString().slice(-4)}`;
    const updated: RegistrationRequest = {
      ...req,
      status: 'approved',
      generatedLoginId: loginId
    };

    setRequests(requests.map(r => r.id === req.id ? updated : r));
    setIsDetailsOpen(false);

    toast({
      title: 'Registration Approved & Credentials Generated',
      description: `Welcome notification & Login ID (${loginId}) dispatched to ${req.email}.`,
    });
  };

  const handleReject = () => {
    if (!selectedRequest) return;
    if (!rejectionReason.trim()) {
      toast({ title: 'Rejection Reason Required', description: 'Please enter a reason for rejection.', variant: 'destructive' });
      return;
    }

    const updated: RegistrationRequest = {
      ...selectedRequest,
      status: 'rejected',
      rejectionReason: rejectionReason.trim()
    };

    setRequests(requests.map(r => r.id === selectedRequest.id ? updated : r));
    setIsRejectOpen(false);
    setIsDetailsOpen(false);
    setRejectionReason('');

    toast({
      title: 'Registration Request Rejected',
      description: `Notification sent to ${selectedRequest.email} with rejection details.`,
      variant: 'destructive'
    });
  };

  const columns = [
    {
      header: 'Application ID',
      accessorKey: 'id' as keyof RegistrationRequest,
      sortable: true,
      cell: (item: RegistrationRequest) => <span className="font-mono text-xs font-bold text-foreground">{item.id}</span>
    },
    {
      header: 'Applicant Name',
      accessorKey: 'name' as keyof RegistrationRequest,
      sortable: true,
      cell: (item: RegistrationRequest) => (
        <div>
          <div className="font-semibold text-foreground">{item.name}</div>
          <div className="text-xs text-muted-foreground">{item.email} • {item.phone}</div>
        </div>
      )
    },
    {
      header: 'Type',
      cell: (item: RegistrationRequest) => (
        <span className={`px-2 py-0.5 rounded text-xs font-bold ${item.applicantType === 'vendor' ? 'bg-primary/10 text-primary border border-primary/20' : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'}`}>
          {item.applicantType === 'vendor' ? `${item.vendorType || 'B2B'} Vendor` : `${item.customerType || 'B2B'} Customer`}
        </span>
      )
    },
    {
      header: 'Categories / GST',
      cell: (item: RegistrationRequest) => (
        <div className="text-xs">
          <div className="text-foreground font-medium">{item.categories?.join(', ') || item.gstNumber || 'Standard'}</div>
          <div className="text-muted-foreground text-[11px]">{item.location}</div>
        </div>
      )
    },
    {
      header: 'Submitted Date',
      accessorKey: 'submittedAt' as keyof RegistrationRequest,
      sortable: true,
      cell: (item: RegistrationRequest) => formatDate(item.submittedAt)
    },
    {
      header: 'Status',
      accessorKey: 'status' as keyof RegistrationRequest,
      sortable: true,
      cell: (item: RegistrationRequest) => (
        <span className={`px-2 py-0.5 rounded text-xs font-bold ${
          item.status === 'approved'
            ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'
            : item.status === 'rejected'
            ? 'bg-rose-500/10 text-rose-600 border border-rose-500/20'
            : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
        }`}>
          {item.status.toUpperCase()}
        </span>
      )
    },
    {
      header: 'Actions',
      cell: (item: RegistrationRequest) => (
        <div className="flex items-center gap-1.5">
          <Button
            size="sm"
            variant="outline"
            className="h-8 text-xs font-medium"
            onClick={() => { setSelectedRequest(item); setIsDetailsOpen(true); }}
          >
            <Eye className="w-3.5 h-3.5 mr-1" /> Check Details
          </Button>

          {item.status === 'pending' && (
            <>
              <Button
                size="sm"
                className="h-8 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium"
                onClick={() => handleApprove(item)}
              >
                <Check className="w-3.5 h-3.5 mr-1" /> Approve
              </Button>
              <Button
                size="sm"
                variant="destructive"
                className="h-8 text-xs font-medium"
                onClick={() => { setSelectedRequest(item); setIsRejectOpen(true); }}
              >
                <X className="w-3.5 h-3.5 mr-1" /> Reject
              </Button>
            </>
          )}
        </div>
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
        title="Registration Approval System"
        description="Verify submitted licenses, check applicant details, approve/reject registrations, and auto-dispatch credentials with SMS/Email notifications."
      />

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <MetricCard
          title="Pending Requests"
          value={requests.filter((r) => r.status === 'pending').length}
          variant="amber"
        />
        <MetricCard
          title="Approved Registrations"
          value={requests.filter((r) => r.status === 'approved').length}
          variant="emerald"
        />
        <MetricCard
          title="Rejected Applications"
          value={requests.filter((r) => r.status === 'rejected').length}
          variant="rose"
        />
        <MetricCard title="Total Processed" value={requests.length} variant="purple" />
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 border-b pb-3">
        {[
          { id: 'pending', label: `Pending Requests (${requests.filter(r => r.status === 'pending').length})` },
          { id: 'approved', label: `Approved (${requests.filter(r => r.status === 'approved').length})` },
          { id: 'rejected', label: `Rejected (${requests.filter(r => r.status === 'rejected').length})` },
          { id: 'all', label: `All Requests (${requests.length})` },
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
          data={filteredRequests}
          columns={columns}
          searchKey="name"
          searchPlaceholder="Search registration requests by name, ID, or email..."
        />
      </div>

      {/* Check Details Modal */}
      {isDetailsOpen && selectedRequest && (
        <Dialog open={isDetailsOpen} onOpenChange={setIsDetailsOpen}>
          <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Application Inspector: {selectedRequest.id}</span>
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                  selectedRequest.status === 'approved'
                    ? 'bg-emerald-500/10 text-emerald-600'
                    : selectedRequest.status === 'rejected'
                    ? 'bg-rose-500/10 text-rose-600'
                    : 'bg-amber-500/10 text-amber-600'
                }`}>
                  {selectedRequest.status.toUpperCase()}
                </span>
              </DialogTitle>
            </DialogHeader>

            <div className="py-3 space-y-4 text-xs">
              {/* Applicant Summary */}
              <div className="p-4 bg-muted/30 rounded-xl border space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-bold text-foreground">{selectedRequest.name}</h4>
                  <span className="font-semibold text-primary">
                    {selectedRequest.applicantType === 'vendor' ? `${selectedRequest.vendorType} Vendor` : `${selectedRequest.customerType} Customer`}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                  <div>Email: <strong className="text-foreground">{selectedRequest.email}</strong></div>
                  <div>Phone: <strong className="text-foreground">{selectedRequest.phone}</strong></div>
                  <div>Location: <strong className="text-foreground">{selectedRequest.location}</strong></div>
                  <div>Date: <strong className="text-foreground">{formatDate(selectedRequest.submittedAt)}</strong></div>
                </div>
              </div>

              {/* Uploaded Documents List */}
              <div className="space-y-2">
                <h4 className="font-bold text-foreground text-xs uppercase tracking-wider flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-primary" /> Uploaded Document Verification Checklist
                </h4>

                {(!selectedRequest.documents || selectedRequest.documents.length === 0) ? (
                  <p className="text-muted-foreground p-3 bg-muted/20 rounded-lg">No documents attached with this application.</p>
                ) : (
                  <div className="space-y-2">
                    {selectedRequest.documents.map((doc) => (
                      <div key={doc.id} className="p-3 bg-card border rounded-lg flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-foreground">{doc.name}</p>
                          <p className="text-[11px] text-muted-foreground font-mono">{doc.documentNumber || 'Document ID: ' + doc.id}</p>
                        </div>
                        <span className="text-[11px] font-bold text-emerald-600 bg-emerald-500/10 px-2 py-1 rounded flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Ready for Review
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Generated Login ID if Approved */}
              {selectedRequest.status === 'approved' && (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-1">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-bold">
                    <KeyRound className="w-4 h-4" /> Generated Vendor / User Login ID
                  </div>
                  <p className="font-mono text-sm font-bold text-foreground">
                    {selectedRequest.generatedLoginId || 'VEND_ACTIVE_2026'}
                  </p>
                  <p className="text-[11px] text-emerald-600/90 dark:text-emerald-400/90">
                    Welcome credentials and temporary password dispatched to applicant email.
                  </p>
                </div>
              )}

              {/* Rejection Note if Rejected */}
              {selectedRequest.status === 'rejected' && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl space-y-1 text-rose-700 dark:text-rose-400">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" /> Rejection Reason
                  </div>
                  <p className="text-xs">{selectedRequest.rejectionReason || 'Failed document verification.'}</p>
                </div>
              )}

              {/* Automated Notification Dispatch info */}
              <div className="p-3 bg-muted/40 rounded-xl flex items-center gap-3 text-muted-foreground">
                <BellRing className="w-5 h-5 text-primary shrink-0" />
                <span className="text-[11px]">
                  All approve / reject decisions automatically trigger notifications sent to the vendor / user with real-time tracking.
                </span>
              </div>
            </div>

            <DialogFooter className="gap-2">
              {selectedRequest.status === 'pending' ? (
                <>
                  <Button variant="destructive" size="sm" onClick={() => setIsRejectOpen(true)}>
                    Reject Application
                  </Button>
                  <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => handleApprove(selectedRequest)}>
                    Approve & Send Notification
                  </Button>
                </>
              ) : (
                <Button size="sm" variant="outline" onClick={() => setIsDetailsOpen(false)}>
                  Close
                </Button>
              )}
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}

      {/* Reject Reason Dialog */}
      <Dialog open={isRejectOpen} onOpenChange={setIsRejectOpen}>
        <DialogContent className="sm:max-w-[420px]">
          <DialogHeader>
            <DialogTitle className="text-rose-600">Reject Registration Request</DialogTitle>
          </DialogHeader>
          <div className="py-3 space-y-3 text-xs">
            <p className="text-muted-foreground">
              Please enter the reason for rejection. This explanation will be automatically dispatched to the applicant via email and SMS notification.
            </p>
            <textarea
              className="w-full h-24 p-2.5 rounded-lg border border-border bg-background outline-none focus:border-rose-500"
              placeholder="e.g. Mismatch in GSTIN entity name or invalid Pollution Control Board authorization."
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button size="sm" variant="outline" onClick={() => setIsRejectOpen(false)}>Cancel</Button>
            <Button size="sm" variant="destructive" onClick={handleReject}>Confirm Rejection & Send Alert</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
