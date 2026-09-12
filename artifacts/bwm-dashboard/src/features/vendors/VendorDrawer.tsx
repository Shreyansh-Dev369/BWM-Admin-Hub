import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Vendor, VendorDocument } from '@/types';
import {
  X, MapPin, Phone, Mail, Calendar, TrendingUp, AlertTriangle, ShieldCheck,
  FileText, CheckCircle2, XCircle, KeyRound, Lock, ShieldAlert,
  Ban, Check, AlertOctagon, History, Wallet, DollarSign, ExternalLink
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { AvatarWithFallback } from '@/components/shared/AvatarWithFallback';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { mockBookings } from '@/mock/bookings';
import { useToast } from '@/hooks/use-toast';

interface VendorDrawerProps {
  vendor: Vendor | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateVendor?: (updated: Vendor) => void;
}

export function VendorDrawer({ vendor, isOpen, onClose, onUpdateVendor }: VendorDrawerProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'profile' | 'documents' | 'compliance' | 'orders' | 'fraud' | 'wallet'>('profile');
  const [isBlacklisting, setIsBlacklisting] = useState(false);
  const [blacklistReasonInput, setBlacklistReasonInput] = useState('');
  const [depositAmount, setDepositAmount] = useState('');

  if (!vendor) return null;

  // Filter bookings for this vendor
  const vendorBookings = mockBookings.filter(b => b.vendorId === vendor.id);

  const handleToggleBlacklist = () => {
    if (!vendor) return;
    const nextStatus = !vendor.isBlacklisted;
    const updated: Vendor = {
      ...vendor,
      isBlacklisted: nextStatus,
      blacklistReason: nextStatus ? (blacklistReasonInput || 'Administrative policy violation / Suspicious cancellations') : undefined,
      status: nextStatus ? 'blocked' : 'active'
    };
    onUpdateVendor?.(updated);
    setIsBlacklisting(false);
    toast({
      title: nextStatus ? 'Vendor Blacklisted' : 'Vendor Whitelisted',
      description: `${vendor.name} has been ${nextStatus ? 'blacklisted and blocked' : 'whitelisted and restored to active status'}.`,
      variant: nextStatus ? 'destructive' : 'default'
    });
  };

  const handleVerifyDocument = (docId: string, status: 'verified' | 'rejected') => {
    const updatedDocs = (vendor.documents || []).map(doc => 
      doc.id === docId ? { ...doc, status } : doc
    );
    const updated: Vendor = {
      ...vendor,
      documents: updatedDocs
    };
    onUpdateVendor?.(updated);
    toast({
      title: status === 'verified' ? 'Document Verified' : 'Document Rejected',
      description: `Document marked as ${status}.`
    });
  };

  const handleSuspendForFraud = () => {
    const updated: Vendor = {
      ...vendor,
      status: 'suspended',
      fraudRiskScore: 'high'
    };
    onUpdateVendor?.(updated);
    toast({
      title: 'Vendor Suspended for Fraud Risk',
      description: `${vendor.name} has been suspended due to abnormal cancellation patterns.`,
      variant: 'destructive'
    });
  };

  const isLowBalance = (vendor.walletBalance || 0) < 5000;
  const operations = vendor.operationalProfile ?? {
    contactPerson: 'Not recorded',
    dailyCapacity: vendor.vendorType === 'B2B' ? '1 tonne / day' : '250 kg / day',
    vehicleCount: vendor.vendorType === 'B2B' ? 2 : 1,
    vehicleTypes: vendor.vendorType === 'B2B' ? ['Pickup van', 'Mini truck'] : ['Pickup van'],
    serviceRadiusKm: vendor.vendorType === 'B2B' ? 50 : 15,
    materialScope: 'specific' as const,
    acceptedMaterials: vendor.categories,
  };
  const compliance = vendor.complianceProfile;
  const pickup = vendor.pickupProfile;

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-[560px] bg-card border-l border-border flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between p-4 border-b border-border shrink-0 bg-background/95 backdrop-blur">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${vendor.vendorType === 'B2B' ? 'bg-indigo-500/10 text-indigo-600 border border-indigo-500/20' : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'}`}>
                  {vendor.vendorType} Vendor
                </span>
                {vendor.isBlacklisted && (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500/10 text-rose-600 border border-rose-500/20 flex items-center gap-1">
                    <Ban className="w-3 h-3" /> Blacklisted
                  </span>
                )}
                {vendor.fraudRiskScore === 'high' && (
                  <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-500/15 text-red-600 border border-red-500/30 flex items-center gap-1">
                    <AlertOctagon className="w-3 h-3" /> High Risk ({vendor.cancellationCount || 0} Cancels)
                  </span>
                )}
              </div>
              <button 
                onClick={onClose}
                className="p-1 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Vendor Identity Bar */}
            <div className="p-5 border-b border-border shrink-0 bg-muted/20">
              <div className="flex items-start gap-4">
                <AvatarWithFallback 
                  name={vendor.name} 
                  color={vendor.avatarColor}
                  className="w-14 h-14 text-lg shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-foreground truncate">{vendor.name}</h3>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    ID: <strong className="font-mono text-foreground">{vendor.id}</strong> • Location: {vendor.location}
                  </p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    <StatusBadge status={vendor.status} />
                    <StatusBadge status={vendor.kyc} />
                    {vendor.categories?.map((cat) => (
                      <span key={cat} className="px-2 py-0.5 rounded text-[11px] bg-primary/10 text-primary font-medium">
                        {cat}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex px-4 border-b border-border shrink-0 gap-2 bg-background/50 overflow-x-auto scrollbar-hide text-xs font-medium">
              <button 
                className={`py-3 px-2 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === 'profile' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('profile')}
              >
                Profile & Auth
              </button>
              <button 
                className={`py-3 px-2 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === 'documents' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('documents')}
              >
                <FileText className="w-3.5 h-3.5" />
                Documents ({(vendor.documents || []).length})
              </button>
              <button 
                className={`py-3 px-2 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === 'compliance' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('compliance')}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {vendor.vendorType === 'B2B' ? 'Compliance' : 'Pickup Rules'}
              </button>
              <button 
                className={`py-3 px-2 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === 'orders' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('orders')}
              >
                <History className="w-3.5 h-3.5" />
                Orders ({vendorBookings.length})
              </button>
              <button 
                className={`py-3 px-2 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === 'fraud' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('fraud')}
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                Fraud & Risk
              </button>
              <button 
                className={`py-3 px-2 border-b-2 whitespace-nowrap transition-colors flex items-center gap-1.5 ${activeTab === 'wallet' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('wallet')}
              >
                <Wallet className="w-3.5 h-3.5" />
                Wallet & Deposit
              </button>
            </div>

            {/* Scrollable Tab Content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-hide">
              {/* TAB 1: Profile & Credentials */}
              {activeTab === 'profile' && (
                <div className="space-y-5">
                  {/* Credentials / Login Info */}
                  <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <KeyRound className="w-4 h-4 text-primary" />
                        <h4 className="text-sm font-bold text-foreground">Vendor Portal Credentials</h4>
                      </div>
                      <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${vendor.credentials?.status === 'active' ? 'bg-emerald-500/10 text-emerald-600' : 'bg-amber-500/10 text-amber-600'}`}>
                        {vendor.credentials?.status ? vendor.credentials.status.toUpperCase() : 'ACTIVE'}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-xs">
                      <div className="bg-background/80 p-2.5 rounded-lg border border-border">
                        <span className="text-muted-foreground block mb-0.5">Login ID / Username</span>
                        <span className="font-mono font-bold text-foreground">{vendor.credentials?.loginId || `VEND_${vendor.id}`}</span>
                      </div>
                      <div className="bg-background/80 p-2.5 rounded-lg border border-border">
                        <span className="text-muted-foreground block mb-0.5">Password Status</span>
                        <span className="font-mono font-medium text-foreground">{vendor.credentials?.temporaryPassword || 'Set by Vendor'}</span>
                      </div>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <Button 
                        size="sm" 
                        variant="outline" 
                        className="text-xs h-7"
                        onClick={() => toast({ title: 'Password Reset Sent', description: `Temporary password link sent to ${vendor.email}` })}
                      >
                        Reset Password
                      </Button>
                    </div>
                  </div>

                  {/* Contact Info */}
                  <div className="bg-card border border-border rounded-xl p-4 space-y-3">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Contact & Location</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span>{vendor.phone}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span>{vendor.email}</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                        <span>{vendor.address}, {vendor.location}</span>
                      </div>
                      {vendor.gstNumber && (
                        <div className="flex items-center gap-3 pt-1">
                          <span className="text-xs text-muted-foreground font-semibold">GSTIN:</span>
                          <span className="font-mono text-xs font-bold text-foreground">{vendor.gstNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="bg-card border border-border rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-foreground">Operations & Pickup Readiness</h4>
                        <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-600">Dispatch ready</span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div className="rounded-lg bg-muted/40 p-2.5"><span className="block text-[10px] uppercase text-muted-foreground">Primary contact</span><span className="font-semibold">{operations.contactPerson || 'Not recorded'}</span></div>
                        <div className="rounded-lg bg-muted/40 p-2.5"><span className="block text-[10px] uppercase text-muted-foreground">Daily capacity</span><span className="font-semibold">{operations.dailyCapacity || 'Not recorded'}</span></div>
                        <div className="rounded-lg bg-muted/40 p-2.5"><span className="block text-[10px] uppercase text-muted-foreground">Fleet</span><span className="font-semibold">{operations.vehicleCount || 0} vehicle(s)</span></div>
                        <div className="rounded-lg bg-muted/40 p-2.5"><span className="block text-[10px] uppercase text-muted-foreground">Coverage radius</span><span className="font-semibold">{operations.serviceRadiusKm || 0} km</span></div>
                      </div>
                      <div className="space-y-1.5 text-xs"><span className="font-semibold text-muted-foreground">Vehicles</span><p>{operations.vehicleTypes?.join(' • ') || 'Not recorded'}</p></div>
                      <div className="space-y-1.5 text-xs"><span className="font-semibold text-muted-foreground">Accepted materials</span><p>{operations.materialScope === 'all' ? 'All materials' : operations.acceptedMaterials?.join(' • ') || 'Not recorded'}</p></div>
                    </div>
                  

                  {/* Whitelist / Blacklist Toggle Box */}
                  <div className="bg-card border border-border rounded-xl p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-foreground">Whitelist / Blacklist Control</h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {vendor.isBlacklisted ? 'This vendor is currently blacklisted and blocked from receiving orders.' : 'Vendor is whitelisted and eligible for scrap dispatch.'}
                        </p>
                      </div>
                      <Button 
                        size="sm"
                        variant={vendor.isBlacklisted ? 'outline' : 'destructive'}
                        className="text-xs shrink-0 ml-3"
                        onClick={() => setIsBlacklisting(!isBlacklisting)}
                      >
                        {vendor.isBlacklisted ? 'Whitelist Vendor' : 'Blacklist Vendor'}
                      </Button>
                    </div>

                    {isBlacklisting && (
                      <div className="mt-4 pt-4 border-t border-border space-y-3">
                        <label className="text-xs font-semibold text-foreground">
                          {vendor.isBlacklisted ? 'Reason for Whitelisting / Restoration:' : 'Reason for Blacklisting:'}
                        </label>
                        <input
                          type="text"
                          className="w-full p-2 text-xs border border-border rounded-lg bg-background outline-none focus:border-primary"
                          placeholder="e.g. Multiple cancellations, forged weight slips, policy violation"
                          value={blacklistReasonInput}
                          onChange={(e) => setBlacklistReasonInput(e.target.value)}
                        />
                        <div className="flex justify-end gap-2">
                          <Button size="sm" variant="ghost" className="h-7 text-xs" onClick={() => setIsBlacklisting(false)}>Cancel</Button>
                          <Button size="sm" className="h-7 text-xs" onClick={handleToggleBlacklist}>
                            Confirm {vendor.isBlacklisted ? 'Whitelist' : 'Blacklist'}
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 2: Documents */}
              {activeTab === 'documents' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-foreground">Compliance & Verification Documents</h4>
                      <p className="text-xs text-muted-foreground">Review and approve uploaded licenses and tax documents.</p>
                    </div>
                  </div>

                  {(!vendor.documents || vendor.documents.length === 0) ? (
                    <div className="p-8 text-center bg-muted/20 border border-dashed rounded-xl text-muted-foreground text-xs">
                      No documents uploaded yet.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {vendor.documents.map((doc) => (
                        <div key={doc.id} className="bg-card border border-border rounded-xl p-3.5 flex items-center justify-between gap-3">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${doc.status === 'verified' ? 'bg-emerald-500/10 text-emerald-600' : doc.status === 'rejected' ? 'bg-rose-500/10 text-rose-600' : 'bg-amber-500/10 text-amber-600'}`}>
                              <FileText className="w-5 h-5" />
                            </div>
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-foreground truncate">{doc.name}</p>
                              <p className="text-xs text-muted-foreground font-mono">
                                {doc.documentNumber || 'Doc ID: ' + doc.id} • Uploaded {doc.uploadedAt}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {doc.status === 'verified' && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 bg-emerald-500/10 px-2 py-1 rounded">
                                <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                              </span>
                            )}
                            {doc.status === 'rejected' && (
                              <span className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 bg-rose-500/10 px-2 py-1 rounded">
                                <XCircle className="w-3.5 h-3.5" /> Rejected
                              </span>
                            )}
                            {doc.status === 'pending' && (
                              <div className="flex gap-1.5">
                                <Button size="sm" className="h-7 text-xs bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => handleVerifyDocument(doc.id, 'verified')}>
                                  Approve
                                </Button>
                                <Button size="sm" variant="destructive" className="h-7 text-xs" onClick={() => handleVerifyDocument(doc.id, 'rejected')}>
                                  Reject
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'compliance' && (
                <div className="space-y-4">
                  {vendor.vendorType === 'B2B' ? (
                    <>
                      <div><h4 className="text-sm font-bold text-foreground">B2B Compliance & Traceability</h4><p className="mt-1 text-xs text-muted-foreground">Review legal entity details and processing authorizations before routing regulated materials.</p></div>
                      <div className="grid grid-cols-2 gap-3 text-xs">
                        <div className="rounded-xl border border-border bg-muted/20 p-3"><span className="block text-[10px] uppercase text-muted-foreground">Partner role</span><span className="mt-1 block font-semibold capitalize">{compliance?.partnerRole || 'Not recorded'}</span></div>
                        <div className="rounded-xl border border-border bg-muted/20 p-3"><span className="block text-[10px] uppercase text-muted-foreground">Invoice workflow</span><span className="mt-1 block font-semibold">{compliance?.invoiceWorkflow === 'e_invoice' ? 'e-Invoice / IRN' : 'Standard GST invoice'}</span></div>
                        <div className="rounded-xl border border-border bg-muted/20 p-3"><span className="block text-[10px] uppercase text-muted-foreground">Company PAN</span><span className="mt-1 block font-mono font-semibold">{compliance?.companyPan || 'Not recorded'}</span></div>
                        <div className="rounded-xl border border-border bg-muted/20 p-3"><span className="block text-[10px] uppercase text-muted-foreground">Authorization expiry</span><span className="mt-1 block font-semibold">{compliance?.authorizationExpiry ? formatDate(compliance.authorizationExpiry) : 'Needs review'}</span></div>
                      </div>
                      <div className="space-y-2 rounded-xl border border-border p-4 text-xs"><div className="flex justify-between gap-3"><span className="text-muted-foreground">EPR registration</span><span className="font-mono font-semibold text-foreground">{compliance?.eprRegistrationNumber || 'Not provided / not applicable'}</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">SPCB consent / authorization</span><span className="font-mono font-semibold text-foreground">{compliance?.spcbAuthorizationNumber || 'Not provided / not applicable'}</span></div><div className="flex justify-between gap-3"><span className="text-muted-foreground">IT asset data destruction</span><span className={`font-semibold ${compliance?.dataDestructionAvailable ? 'text-emerald-600' : 'text-muted-foreground'}`}>{compliance?.dataDestructionAvailable ? 'Certificate available' : 'Not offered'}</span></div></div>
                      <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-3 text-xs text-amber-800 dark:text-amber-200"><strong>Admin check:</strong> Verify current registrations and documentation against the partner’s exact material role before activating regulated EPR flows.</div>
                    </>
                  ) : (
                    <>
                      <div><h4 className="text-sm font-bold text-foreground">B2C Pickup Rules</h4><p className="mt-1 text-xs text-muted-foreground">These controls protect the customer handover and payment process.</p></div>
                      <div className="space-y-3"><div className="flex items-center justify-between rounded-xl border border-border p-3 text-xs"><span className="text-muted-foreground">Customer payout modes</span><span className="font-semibold">{pickup?.payoutModes?.join(' · ') || 'UPI · bank'}</span></div><div className="flex items-center justify-between rounded-xl border border-border p-3 text-xs"><span className="text-muted-foreground">Customer OTP at handover</span><span className={pickup?.customerOtpRequired === false ? 'font-semibold text-muted-foreground' : 'font-semibold text-emerald-600'}>{pickup?.customerOtpRequired === false ? 'Not required' : 'Required'}</span></div><div className="flex items-center justify-between rounded-xl border border-border p-3 text-xs"><span className="text-muted-foreground">Pickup photo & weight proof</span><span className={pickup?.pickupProofRequired === false ? 'font-semibold text-muted-foreground' : 'font-semibold text-emerald-600'}>{pickup?.pickupProofRequired === false ? 'Not required' : 'Required'}</span></div></div>
                      <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 text-xs text-foreground"><strong>Dispatch safeguard:</strong> Do not release a final payout until the pickup proof and accepted QC/weight are recorded.</div>
                    </>
                  )}
                </div>
              )}

              {/* TAB 3: Order History */}
              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-foreground">Order & Pickup History</h4>
                      <p className="text-xs text-muted-foreground">Track all bookings assigned to and fulfilled by this vendor.</p>
                    </div>
                  </div>

                  {vendorBookings.length === 0 ? (
                    <div className="p-8 text-center bg-muted/20 border border-dashed rounded-xl text-muted-foreground text-xs">
                      No order history found for this vendor.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {vendorBookings.map((b) => (
                        <div key={b.id} className="bg-card border border-border rounded-xl p-3.5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-foreground">{b.bookingId}</span>
                            <StatusBadge status={b.status} />
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                            <div>
                              <span className="block text-[10px] uppercase">Customer</span>
                              <span className="font-semibold text-foreground">{b.customerName}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] uppercase">Waste Category & Weight</span>
                              <span className="font-semibold text-foreground">{b.category || b.material} • {b.weight}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] uppercase">Pickup Date</span>
                              <span className="font-medium text-foreground">{b.pickupDate} ({b.pickupTime})</span>
                            </div>
                            <div>
                              <span className="block text-[10px] uppercase">Order Value</span>
                              <span className="font-bold text-foreground">{formatCurrency(b.finalPrice || b.estimatedPrice)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 4: Fraud & Risk Detection */}
              {activeTab === 'fraud' && (
                <div className="space-y-5">
                  <div className={`p-4 rounded-xl border ${vendor.fraudRiskScore === 'high' ? 'bg-red-500/10 border-red-500/30' : vendor.fraudRiskScore === 'medium' ? 'bg-amber-500/10 border-amber-500/30' : 'bg-emerald-500/10 border-emerald-500/30'}`}>
                    <div className="flex items-center gap-3">
                      <ShieldAlert className={`w-8 h-8 ${vendor.fraudRiskScore === 'high' ? 'text-red-600' : vendor.fraudRiskScore === 'medium' ? 'text-amber-600' : 'text-emerald-600'}`} />
                      <div>
                        <h4 className="text-sm font-bold text-foreground">
                          Fraud Risk Level: {vendor.fraudRiskScore.toUpperCase()}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Monitors abnormal cancellation spikes, weight discrepancies, and customer disputes.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="bg-card border border-border rounded-xl p-3 text-center">
                      <p className="text-[10px] uppercase text-muted-foreground font-semibold">Total Cancellations</p>
                      <p className={`text-xl font-bold mt-1 ${vendor.cancellationCount > 3 ? 'text-rose-600' : 'text-foreground'}`}>
                        {vendor.cancellationCount || 0}
                      </p>
                    </div>
                    <div className="bg-card border border-border rounded-xl p-3 text-center">
                      <p className="text-[10px] uppercase text-muted-foreground font-semibold">Completion Rate</p>
                      <p className={`text-xl font-bold mt-1 ${vendor.completionRate < 80 ? 'text-amber-600' : 'text-foreground'}`}>
                        {vendor.completionRate}%
                      </p>
                    </div>
                    <div className="bg-card border border-border rounded-xl p-3 text-center">
                      <p className="text-[10px] uppercase text-muted-foreground font-semibold">Customer Rating</p>
                      <p className="text-xl font-bold mt-1 text-foreground">
                        ★ {vendor.rating}/5
                      </p>
                    </div>
                  </div>

                  {vendor.cancellationCount > 3 && (
                    <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4 text-xs space-y-2">
                      <div className="font-bold text-rose-700 dark:text-rose-400 flex items-center gap-1.5">
                        <AlertTriangle className="w-4 h-4" /> Multiple Cancellations Trigger Activated
                      </div>
                      <p className="text-rose-600/90 dark:text-rose-400/90">
                        This vendor has recorded {vendor.cancellationCount} cancelled pickup assignments. Platform policy recommends freezing account allocation to protect customer SLA.
                      </p>
                      <Button 
                        size="sm" 
                        variant="destructive" 
                        className="w-full mt-2"
                        onClick={handleSuspendForFraud}
                      >
                        Suspend Vendor Allocation Immediately
                      </Button>
                    </div>
                  )}
                </div>
              )}

              {/* TAB 5: Wallet & Deposit */}
              {activeTab === 'wallet' && (
                <div className="space-y-5">
                  {isLowBalance && (
                    <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-semibold">
                        <AlertTriangle className="w-4 h-4 shrink-0" />
                        <span>Low Balance Warning: Balance below ₹5,000 threshold.</span>
                      </div>
                      <Button 
                        size="sm" 
                        className="h-7 text-xs bg-amber-600 hover:bg-amber-700 text-white"
                        onClick={() => toast({ title: 'Alert Dispatched', description: `Low balance notification sent to ${vendor.name}.` })}
                      >
                        Send Alert
                      </Button>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-5 bg-gradient-to-br from-primary/10 to-primary/5 rounded-xl border border-primary/20">
                      <p className="text-xs font-semibold text-primary uppercase tracking-wider">Available Wallet</p>
                      <p className="text-2xl font-black text-foreground mt-2">{formatCurrency(vendor.walletBalance)}</p>
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" className="h-7 text-xs flex-1">Add Funds</Button>
                        <Button size="sm" variant="outline" className="h-7 text-xs flex-1">Deduct</Button>
                      </div>
                    </div>

                    <div className="p-5 bg-gradient-to-br from-emerald-500/10 to-emerald-500/5 rounded-xl border border-emerald-500/20">
                      <p className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">Security Deposit</p>
                      <p className="text-2xl font-black text-foreground mt-2">{formatCurrency(vendor.securityDeposit || 0)}</p>
                      <div className="mt-3 flex gap-2">
                        <Button size="sm" variant="outline" className="h-7 text-xs flex-1 border-emerald-500/30 text-emerald-600">
                          Manage Deposit
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions Bar */}
            <div className="p-4 border-t border-border bg-muted/20 shrink-0 flex justify-between items-center gap-2">
              <span className="text-xs text-muted-foreground">
                Joined: {formatDate(vendor.joinDate)}
              </span>
              <div className="flex gap-2">
                {vendor.status === 'pending' && (
                  <Button 
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    onClick={() => {
                      onUpdateVendor?.({ ...vendor, status: 'active' });
                      toast({ title: 'Vendor Approved', description: `${vendor.name} is now Active.` });
                    }}
                  >
                    Approve Vendor
                  </Button>
                )}
                {vendor.status === 'active' && !vendor.isBlacklisted && (
                  <Button 
                    variant="outline" 
                    className="text-amber-600 border-amber-300 hover:bg-amber-50"
                    onClick={() => {
                      onUpdateVendor?.({ ...vendor, status: 'suspended' });
                      toast({ title: 'Vendor Suspended', description: `${vendor.name} has been suspended.` });
                    }}
                  >
                    Suspend
                  </Button>
                )}
                <Button variant="outline" onClick={onClose}>Close</Button>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
