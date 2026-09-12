import { ChangeEvent, useEffect, useMemo, useRef, useState } from 'react';
import { useSearch } from 'wouter';
import { motion } from 'framer-motion';
import { PageHeader, DataTable } from '@/components/shared';
import { mockVendors } from '@/mock/vendors';
import { Vendor, VendorCategory } from '@/types';
import { AvatarWithFallback } from '@/components/shared/AvatarWithFallback';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import {
  Plus,
  Download,
  Upload,
  MoreHorizontal,
  Filter,
  X,
  FileSpreadsheet,
  ChevronDown,
  ShieldAlert,
  Ban,
  Building2,
  User,
  KeyRound,
  CheckCircle2,
  AlertTriangle,
  FileText
} from 'lucide-react';
import { VendorDrawer } from '@/features/vendors/VendorDrawer';
import { MetricCard } from '@/components/shared/MetricCard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator
} from '@/components/ui/dropdown-menu';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useToast } from '@/hooks/use-toast';

type VendorStatus = 'active' | 'pending' | 'blocked' | 'suspended';

const VENDOR_CATEGORIES: VendorCategory[] = [
  'IT waste',
  'E waste',
  'Plastic',
  'Rubber',
  'Paper',
  'Metal',
  'Glass'
];

type VendorForm = {
  name: string;
  contactPerson: string;
  vendorType: 'B2B' | 'B2C';
  email: string;
  phone: string;
  location: string;
  address: string;
  gstNumber: string;
  kycDocumentType: 'AADHAAR' | 'PAN';
  kycDocumentNumber: string;
  categories: VendorCategory[];
  materialScope: 'all' | 'specific';
  acceptedMaterials: string[];
  dailyCapacity: string;
  vehicleCount: string;
  vehicleTypes: string[];
  serviceRadiusKm: string;
  partnerRole: 'collector' | 'aggregator' | 'recycler' | 'refurbisher' | 'PRO';
  legalEntityType: 'proprietorship' | 'partnership' | 'private_limited' | 'llp' | 'other';
  companyPan: string;
  cinOrRegistrationNumber: string;
  eprRegistrationNumber: string;
  spcbAuthorizationNumber: string;
  authorizationExpiry: string;
  invoiceWorkflow: 'standard' | 'e_invoice';
  dataDestructionAvailable: boolean;
  payoutModes: Array<'UPI' | 'bank' | 'cash'>;
  pickupProofRequired: boolean;
  customerOtpRequired: boolean;
  walletBalance: string;
  securityDeposit: string;
  status: VendorStatus;
  loginId: string;
  temporaryPassword: string;
  hasGstDoc: boolean;
  hasPcbDoc: boolean;
  hasTradeDoc: boolean;
  hasIdDoc: boolean;
  hasBankDoc: boolean;
};

const initialForm: VendorForm = {
  name: '',
  contactPerson: '',
  vendorType: 'B2B',
  email: '',
  phone: '',
  location: '',
  address: '',
  gstNumber: '',
  kycDocumentType: 'AADHAAR',
  kycDocumentNumber: '',
  categories: ['E waste', 'IT waste'],
  materialScope: 'specific',
  acceptedMaterials: ['Electronics', 'Home appliances'],
  dailyCapacity: '500 kg / day',
  vehicleCount: '1',
  vehicleTypes: ['Pickup van'],
  serviceRadiusKm: '15',
  partnerRole: 'collector',
  legalEntityType: 'private_limited',
  companyPan: '',
  cinOrRegistrationNumber: '',
  eprRegistrationNumber: '',
  spcbAuthorizationNumber: '',
  authorizationExpiry: '',
  invoiceWorkflow: 'standard',
  dataDestructionAvailable: false,
  payoutModes: ['UPI', 'bank'],
  pickupProofRequired: true,
  customerOtpRequired: true,
  walletBalance: '10000',
  securityDeposit: '25000',
  status: 'active',
  loginId: '',
  temporaryPassword: 'TempPassword#2026',
  hasGstDoc: true,
  hasPcbDoc: true,
  hasTradeDoc: true,
  hasIdDoc: true,
  hasBankDoc: true,
};

const MATERIAL_OPTIONS = ['Home appliances', 'Electronics', 'IT assets', 'Plastics', 'Steel & iron', 'Copper & aluminium', 'Paper', 'Glass', 'Rubber & tyres'];
const VEHICLE_OPTIONS = ['Pickup van', 'Mini truck', '3-wheeler', 'Tempo', 'Container truck'];
const PAYOUT_OPTIONS: Array<'UPI' | 'bank' | 'cash'> = ['UPI', 'bank', 'cash'];

type FilterState = {
  status: string;
  vendorType: string;
  category: string;
  location: string;
  fraudOnly: boolean;
  blacklistOnly: boolean;
  minBalance: string;
  maxBalance: string;
};

const initialFilters: FilterState = {
  status: '',
  vendorType: '',
  category: '',
  location: '',
  fraudOnly: false,
  blacklistOnly: false,
  minBalance: '',
  maxBalance: '',
};

export function VendorList() {
  const { toast } = useToast();
  const search = useSearch();
  const [vendors, setVendors] = useState<Vendor[]>(() => {
    try { return JSON.parse(localStorage.getItem('bwm-vendors') || '') as Vendor[]; } catch { return mockVendors; }
  });
  const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const [isVendorModalOpen, setVendorModalOpen] = useState(false);
  const [isFilterPanelOpen, setFilterPanelOpen] = useState(false);
  const [vendorForm, setVendorForm] = useState<VendorForm>(initialForm);
  const [formErrors, setFormErrors] = useState<Partial<Record<keyof VendorForm, string>>>({});
  const [filters, setFilters] = useState<FilterState>(initialFilters);
  const [appliedFilters, setAppliedFilters] = useState<FilterState>(initialFilters);
  const [activeTab, setActiveTab] = useState<'all' | 'B2B' | 'B2C' | 'fraud' | 'blacklisted'>('all');
  const [feedback, setFeedback] = useState<string>('');
  const csvInputRef = useRef<HTMLInputElement>(null);
  const excelInputRef = useRef<HTMLInputElement>(null);

  const filteredVendors = useMemo(() => {
    const minBalance = appliedFilters.minBalance === '' ? null : Number(appliedFilters.minBalance);
    const maxBalance = appliedFilters.maxBalance === '' ? null : Number(appliedFilters.maxBalance);

    return vendors.filter((vendor) => {
      // Tab filter
      if (activeTab === 'B2B' && vendor.vendorType !== 'B2B') return false;
      if (activeTab === 'B2C' && vendor.vendorType !== 'B2C') return false;
      if (activeTab === 'fraud' && (vendor.cancellationCount || 0) <= 3 && vendor.fraudRiskScore !== 'high') return false;
      if (activeTab === 'blacklisted' && !vendor.isBlacklisted) return false;

      // Applied Filter criteria
      const matchesStatus = !appliedFilters.status || vendor.status === appliedFilters.status;
      const matchesType = !appliedFilters.vendorType || vendor.vendorType === appliedFilters.vendorType;
      const matchesCategory = !appliedFilters.category || vendor.categories?.includes(appliedFilters.category as VendorCategory);
      const matchesLocation = !appliedFilters.location || vendor.location?.toLowerCase().includes(appliedFilters.location.toLowerCase());
      const matchesFraud = !appliedFilters.fraudOnly || (vendor.cancellationCount > 3 || vendor.fraudRiskScore === 'high');
      const matchesBlacklist = !appliedFilters.blacklistOnly || vendor.isBlacklisted;

      const balance = Number(vendor.walletBalance ?? 0);
      const matchesMin = minBalance === null || balance >= minBalance;
      const matchesMax = maxBalance === null || balance <= maxBalance;

      return (
        matchesStatus &&
        matchesType &&
        matchesCategory &&
        matchesLocation &&
        matchesFraud &&
        matchesBlacklist &&
        matchesMin &&
        matchesMax
      );
    });
  }, [vendors, appliedFilters, activeTab]);

  const activeFilterCount = Object.entries(appliedFilters).filter(([key, val]) => {
    if (typeof val === 'boolean') return val;
    return Boolean(val);
  }).length;

  const locations = useMemo(
    () => Array.from(new Set(vendors.map((vendor) => vendor.location).filter(Boolean))).sort(),
    [vendors],
  );

  const handleUpdateVendor = (updated: Vendor) => {
    setVendors((current) => current.map((v) => (v.id === updated.id ? updated : v)));
    setSelectedVendor(updated);
  };

  const handleToggleBlacklist = (vendor: Vendor) => {
    const nextStatus = !vendor.isBlacklisted;
    const updated: Vendor = {
      ...vendor,
      isBlacklisted: nextStatus,
      blacklistReason: nextStatus ? 'Administrative restriction / Fraud detection threshold exceeded' : undefined,
      status: nextStatus ? 'blocked' : 'active'
    };
    handleUpdateVendor(updated);
    toast({
      title: nextStatus ? 'Vendor Blacklisted' : 'Vendor Whitelisted',
      description: `${vendor.name} is now ${nextStatus ? 'blacklisted and restricted' : 'whitelisted and active'}.`,
      variant: nextStatus ? 'destructive' : 'default'
    });
  };

  const openAddVendorModal = () => {
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    setVendorForm({
      ...initialForm,
      loginId: `VEND_BWM_${randomSuffix}`,
    });
    setFormErrors({});
    setVendorModalOpen(true);
  };

  useEffect(() => {
    localStorage.setItem('bwm-vendors', JSON.stringify(vendors));
  }, [vendors]);

  useEffect(() => {
    if (new URLSearchParams(search).get('register') === '1') openAddVendorModal();
  }, []);

  const toggleFormCategory = (cat: VendorCategory) => {
    setVendorForm((curr) => {
      const exists = curr.categories.includes(cat);
      const nextCategories = exists
        ? curr.categories.filter((c) => c !== cat)
        : [...curr.categories, cat];
      return { ...curr, categories: nextCategories };
    });
  };

  const toggleMultiValue = (field: 'acceptedMaterials' | 'vehicleTypes', value: string) => {
    setVendorForm((current) => ({
      ...current,
      [field]: current[field].includes(value)
        ? current[field].filter((item) => item !== value)
        : [...current[field], value],
    }));
  };

  const togglePayoutMode = (mode: 'UPI' | 'bank' | 'cash') => {
    setVendorForm((current) => ({
      ...current,
      payoutModes: current.payoutModes.includes(mode) ? current.payoutModes.filter((item) => item !== mode) : [...current.payoutModes, mode],
    }));
  };

  const handleAddVendor = () => {
    const errors: Partial<Record<keyof VendorForm, string>> = {};
    if (!vendorForm.name.trim()) errors.name = 'Vendor name is required.';
    if (!vendorForm.contactPerson.trim()) errors.contactPerson = 'Primary contact name is required.';
    if (!vendorForm.location.trim()) errors.location = 'Location is required.';
    if (vendorForm.categories.length === 0) errors.categories = 'Select at least one waste category.';
    if (!vendorForm.loginId.trim()) errors.loginId = 'Login ID is required.';
    if (!vendorForm.kycDocumentNumber.trim()) errors.kycDocumentNumber = 'Aadhaar or PAN is required for KYC.';

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const newId = `V-${Date.now().toString().slice(-4)}`;
    const newVendor: Vendor = {
      id: newId,
      name: vendorForm.name.trim(),
      vendorType: vendorForm.vendorType,
      businessType: vendorForm.categories[0] === 'Plastic' ? 'Plastic' : vendorForm.categories[0] === 'Paper' ? 'Paper' : vendorForm.categories[0] === 'Metal' ? 'Metal' : 'Electronics',
      categories: vendorForm.categories,
      location: vendorForm.location.trim(),
      address: vendorForm.address.trim() || `${vendorForm.location} Industrial Zone`,
      email: vendorForm.email.trim() || `contact@${vendorForm.name.toLowerCase().replace(/[^a-z0-9]/g, '')}.com`,
      phone: vendorForm.phone.trim() || '+91 98000 11223',
      walletBalance: Number(vendorForm.walletBalance || 0),
      securityDeposit: Number(vendorForm.securityDeposit || 0),
      status: vendorForm.status,
      isBlacklisted: false,
      rating: 5.0,
      totalOrders: 0,
      completionRate: 100,
      cancellationCount: 0,
      fraudRiskScore: 'low',
      kyc: 'verified',
      joinDate: new Date().toISOString(),
      gstNumber: vendorForm.gstNumber.trim().toUpperCase() || undefined,
      avatarColor: 'hsl(215 70% 40%)',
      credentials: {
        loginId: vendorForm.loginId.trim(),
        temporaryPassword: vendorForm.temporaryPassword.trim(),
        status: 'temporary',
      },
      documents: [
        ...(vendorForm.hasGstDoc ? [{ id: `doc-gst-${Date.now()}`, name: 'GSTIN Certificate', type: 'GSTIN', status: 'verified' as const, uploadedAt: new Date().toISOString().split('T')[0] }] : []),
        ...(vendorForm.hasPcbDoc ? [{ id: `doc-pcb-${Date.now()}`, name: 'State Pollution Board Auth', type: 'PCB_AUTH', status: 'verified' as const, uploadedAt: new Date().toISOString().split('T')[0] }] : []),
        ...(vendorForm.hasTradeDoc ? [{ id: `doc-trade-${Date.now()}`, name: 'Trade License', type: 'TRADE_LICENSE', status: 'verified' as const, uploadedAt: new Date().toISOString().split('T')[0] }] : []),
        ...(vendorForm.hasIdDoc ? [{ id: `doc-id-${Date.now()}`, name: `${vendorForm.kycDocumentType === 'AADHAAR' ? 'Aadhaar' : 'PAN'} KYC Proof`, type: vendorForm.kycDocumentType, documentNumber: vendorForm.kycDocumentNumber.trim(), status: 'verified' as const, uploadedAt: new Date().toISOString().split('T')[0] }] : []),
        ...(vendorForm.hasBankDoc ? [{ id: `doc-bank-${Date.now()}`, name: 'Bank Details / Cheque', type: 'BANK_PROOF', status: 'verified' as const, uploadedAt: new Date().toISOString().split('T')[0] }] : []),
      ],
      operationalProfile: {
        contactPerson: vendorForm.contactPerson.trim(),
        kycDocumentType: vendorForm.kycDocumentType,
        kycDocumentNumber: vendorForm.kycDocumentNumber.trim(),
        dailyCapacity: vendorForm.dailyCapacity.trim(),
        vehicleCount: Number(vendorForm.vehicleCount || 0),
        vehicleTypes: vendorForm.vehicleTypes,
        serviceRadiusKm: Number(vendorForm.serviceRadiusKm || 0),
        materialScope: vendorForm.materialScope,
        acceptedMaterials: vendorForm.materialScope === 'all' ? MATERIAL_OPTIONS : vendorForm.acceptedMaterials,
      },
      complianceProfile: vendorForm.vendorType === 'B2B' ? {
        partnerRole: vendorForm.partnerRole,
        legalEntityType: vendorForm.legalEntityType,
        companyPan: vendorForm.companyPan.trim() || undefined,
        cinOrRegistrationNumber: vendorForm.cinOrRegistrationNumber.trim() || undefined,
        eprRegistrationNumber: vendorForm.eprRegistrationNumber.trim() || undefined,
        spcbAuthorizationNumber: vendorForm.spcbAuthorizationNumber.trim() || undefined,
        authorizationExpiry: vendorForm.authorizationExpiry || undefined,
        invoiceWorkflow: vendorForm.invoiceWorkflow,
        dataDestructionAvailable: vendorForm.dataDestructionAvailable,
      } : undefined,
      pickupProfile: vendorForm.vendorType === 'B2C' ? {
        payoutModes: vendorForm.payoutModes,
        availability: 'available',
        pickupProofRequired: vendorForm.pickupProofRequired,
        customerOtpRequired: vendorForm.customerOtpRequired,
      } : undefined,
    };

    setVendors((curr) => [newVendor, ...curr]);
    setVendorModalOpen(false);
    toast({
      title: 'Vendor Created Successfully',
      description: `${newVendor.name} (${newVendor.vendorType}) added with Login ID: ${newVendor.credentials?.loginId}`
    });
  };

  const exportCsv = () => {
    const headers = ['ID', 'Name', 'Type', 'Categories', 'Location', 'WalletBalance', 'SecurityDeposit', 'Status', 'Blacklisted', 'Cancellations', 'FraudRisk'];
    const rows = filteredVendors.map(v => [
      `"${v.id}"`,
      `"${v.name}"`,
      `"${v.vendorType}"`,
      `"${v.categories?.join('; ')}"`,
      `"${v.location}"`,
      v.walletBalance,
      v.securityDeposit || 0,
      `"${v.status}"`,
      v.isBlacklisted ? 'Yes' : 'No',
      v.cancellationCount || 0,
      `"${v.fraudRiskScore}"`
    ].join(','));

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'vendors_directory.csv';
    link.click();
    toast({ title: 'Export Successful', description: `${filteredVendors.length} vendors exported to CSV.` });
  };

  const columns = [
    {
      header: 'Vendor Details',
      accessorKey: 'name' as keyof Vendor,
      sortable: true,
      cell: (item: Vendor) => (
        <div className="flex items-center gap-3">
          <AvatarWithFallback
            name={item.name}
            color={item.avatarColor}
            className="h-9 w-9 shrink-0 rounded-lg"
          />
          <div className="min-w-0">
            <div className="font-semibold text-foreground flex items-center gap-1.5 truncate">
              {item.name}
              {item.isBlacklisted && (
                <span className="text-[10px] bg-rose-500/15 text-rose-600 px-1.5 py-0.2 rounded font-bold border border-rose-500/30">
                  Blacklisted
                </span>
              )}
            </div>
            <div className="text-xs text-muted-foreground font-mono flex items-center gap-2">
              <span>{item.id}</span>
              <span>•</span>
              <span className="text-primary font-medium">{item.credentials?.loginId || item.email}</span>
            </div>
          </div>
        </div>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'vendorType' as keyof Vendor,
      sortable: true,
      cell: (item: Vendor) => (
        <span className={`rounded px-2 py-0.5 text-xs font-bold ${item.vendorType === 'B2B' ? 'bg-indigo-500/10 text-indigo-600 border border-indigo-500/20' : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'}`}>
          {item.vendorType || 'B2B'}
        </span>
      ),
    },
    {
      header: 'Categories',
      cell: (item: Vendor) => (
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {item.categories?.slice(0, 2).map((cat) => (
            <span key={cat} className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-foreground">
              {cat}
            </span>
          ))}
          {(item.categories?.length || 0) > 2 && (
            <span className="text-[10px] text-muted-foreground self-center">
              +{(item.categories?.length || 0) - 2}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Location',
      accessorKey: 'location' as keyof Vendor,
      sortable: true,
    },
    {
      header: 'Wallet / Deposit',
      cell: (item: Vendor) => (
        <div>
          <div className={`font-semibold text-xs ${(item.walletBalance || 0) < 5000 ? 'text-amber-600' : 'text-foreground'}`}>
            {formatCurrency(item.walletBalance)}
          </div>
          <div className="text-[10px] text-muted-foreground">
            Dep: {formatCurrency(item.securityDeposit || 0)}
          </div>
        </div>
      ),
    },
    {
      header: 'Fraud Risk / Cancels',
      cell: (item: Vendor) => {
        const cancels = item.cancellationCount || 0;
        const isHigh = item.fraudRiskScore === 'high' || cancels > 3;
        const isMed = item.fraudRiskScore === 'medium';
        return (
          <div className="flex items-center gap-1.5">
            <span className={`px-2 py-0.5 rounded text-[11px] font-bold flex items-center gap-1 ${isHigh ? 'bg-rose-500/15 text-rose-600 border border-rose-500/30' : isMed ? 'bg-amber-500/15 text-amber-600 border border-amber-500/30' : 'bg-emerald-500/10 text-emerald-600'}`}>
              {isHigh && <AlertTriangle className="w-3 h-3" />}
              {cancels} cancels ({item.fraudRiskScore})
            </span>
          </div>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'status' as keyof Vendor,
      sortable: true,
      cell: (item: Vendor) => <StatusBadge status={item.status} />,
    },
    {
      header: 'Actions',
      cell: (item: Vendor) => (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="h-8 w-8 p-0"
              onClick={(event) => event.stopPropagation()}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem
              onClick={() => {
                setSelectedVendor(item);
                setDrawerOpen(true);
              }}
            >
              View Full Profile
            </DropdownMenuItem>

            <DropdownMenuItem
              className={item.isBlacklisted ? 'text-emerald-600' : 'text-rose-600'}
              onClick={() => handleToggleBlacklist(item)}
            >
              <Ban className="w-3.5 h-3.5 mr-2" />
              {item.isBlacklisted ? 'Whitelist Vendor' : 'Blacklist Vendor'}
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            {item.status === 'pending' && (
              <DropdownMenuItem
                className="text-emerald-600"
                onClick={() => {
                  handleUpdateVendor({ ...item, status: 'active' });
                  toast({ title: 'Vendor Approved', description: `${item.name} activated.` });
                }}
              >
                Approve Vendor
              </DropdownMenuItem>
            )}

            {item.status === 'active' && (
              <DropdownMenuItem
                className="text-amber-600"
                onClick={() => {
                  handleUpdateVendor({ ...item, status: 'suspended' });
                  toast({ title: 'Vendor Suspended', description: `${item.name} suspended.` });
                }}
              >
                Suspend Account
              </DropdownMenuItem>
            )}

            {item.status === 'suspended' && (
              <DropdownMenuItem
                className="text-emerald-600"
                onClick={() => {
                  handleUpdateVendor({ ...item, status: 'active' });
                  toast({ title: 'Vendor Activated', description: `${item.name} activated.` });
                }}
              >
                Re-activate
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      ),
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <PageHeader
        title="Vendor Management (DB)"
        description="Lifecycle database: B2B/B2C onboarding, category tagging, documents, wallet deposits, whitelist/blacklist, order history, and fraud cancellation monitoring."
        actions={
          <>
            <Button variant="outline" onClick={exportCsv}>
              <Download className="mr-2 h-4 w-4 text-emerald-500" />
              Export Directory
            </Button>

            <Button onClick={openAddVendorModal}>
              <Plus className="mr-2 h-4 w-4" />
              Register Vendor
            </Button>
          </>
        }
      />

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-5">
        <MetricCard title="Total Registered" value={vendors.length} variant="blue" />
        <MetricCard
          title="B2B Commercial"
          value={vendors.filter((v) => v.vendorType === 'B2B').length}
          variant="purple"
        />
        <MetricCard
          title="B2C Doorstep"
          value={vendors.filter((v) => v.vendorType === 'B2C').length}
          variant="amber"
        />
        <MetricCard
          title="Fraud Risk Flagged"
          value={vendors.filter((v) => (v.cancellationCount || 0) > 3 || v.fraudRiskScore === 'high').length}
          variant="rose"
        />
        <MetricCard
          title="Blacklisted"
          value={vendors.filter((v) => v.isBlacklisted).length}
          variant="emerald"
        />
      </div>

      {/* Segment Tabs */}
      <div className="flex items-center justify-between border-b pb-3 flex-wrap gap-3">
        <div className="flex gap-2">
          {[
            { id: 'all', label: `All Vendors (${vendors.length})` },
            { id: 'B2B', label: `B2B Enterprise (${vendors.filter(v => v.vendorType === 'B2B').length})` },
            { id: 'B2C', label: `B2C Retail (${vendors.filter(v => v.vendorType === 'B2C').length})` },
            { id: 'fraud', label: `Fraud Risk (${vendors.filter(v => (v.cancellationCount || 0) > 3 || v.fraudRiskScore === 'high').length})` },
            { id: 'blacklisted', label: `Blacklisted (${vendors.filter(v => v.isBlacklisted).length})` },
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

        {/* Quick Category Badges Filter */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs">
          <span className="text-muted-foreground font-medium mr-1 text-[11px]">Category:</span>
          {VENDOR_CATEGORIES.map((cat) => {
            const isSelected = appliedFilters.category === cat;
            return (
              <button
                key={cat}
                onClick={() => {
                  const nextCat = isSelected ? '' : cat;
                  setAppliedFilters({ ...appliedFilters, category: nextCat });
                  setFilters({ ...filters, category: nextCat });
                }}
                className={`px-2 py-0.5 rounded-full text-[11px] font-medium border transition-colors ${
                  isSelected
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background text-muted-foreground border-border hover:border-primary/50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      <DataTable
        data={filteredVendors}
        columns={columns}
        searchKey="name"
        searchPlaceholder="Search vendors by name, ID, or login..."
        onRowClick={(vendor) => {
          setSelectedVendor(vendor);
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
                <h4 className="text-sm font-semibold">Filter Vendors</h4>
                <Button variant="ghost" size="sm" className="h-7 w-7 p-0" onClick={() => setFilterPanelOpen(false)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-4 space-y-3 max-h-[60vh] overflow-y-auto text-xs">
                <div>
                  <label className="font-semibold block mb-1">Status</label>
                  <select
                    className="w-full h-9 rounded-md border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                  >
                    <option value="">All Statuses</option>
                    <option value="active">Active</option>
                    <option value="pending">Pending</option>
                    <option value="suspended">Suspended</option>
                    <option value="blocked">Blocked</option>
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

                <div className="flex items-center justify-between pt-2">
                  <span className="font-medium">Show High Fraud Risk only</span>
                  <input
                    type="checkbox"
                    checked={filters.fraudOnly}
                    onChange={(e) => setFilters({ ...filters, fraudOnly: e.target.checked })}
                    className="rounded border-input text-primary focus:ring-primary h-4 w-4"
                  />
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

      {/* Add / Register Vendor Modal */}
      {isVendorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
          <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border bg-background shadow-2xl">
            {/* Modal Header */}
            <div className="flex shrink-0 items-center justify-between border-b px-6 py-4 bg-muted/20">
              <div>
                <h3 className="text-lg font-bold text-foreground">Vendor Registration & Onboarding</h3>
                <p className="text-xs text-muted-foreground">Add B2B/B2C vendor with categories, credentials, documents, and deposit.</p>
              </div>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setVendorModalOpen(false)}>
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Modal Body */}
            <div className="overflow-y-auto p-6 space-y-5 text-xs">
              {/* Type Selection */}
              <div>
                <label className="font-bold text-foreground block mb-2">Vendor Type</label>
                <div className="grid grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setVendorForm({ ...vendorForm, vendorType: 'B2B' })}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      vendorForm.vendorType === 'B2B'
                        ? 'border-primary bg-primary/10 ring-2 ring-primary/20'
                        : 'border-border bg-card hover:bg-muted/50'
                    }`}
                  >
                    <Building2 className={`w-6 h-6 mb-2 ${vendorForm.vendorType === 'B2B' ? 'text-primary' : 'text-muted-foreground'}`} />
                    <p className="font-bold text-sm text-foreground">B2B Commercial Vendor</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Recycling plants, bulk processors, aggregators, industrial smelters.</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setVendorForm({ ...vendorForm, vendorType: 'B2C' })}
                    className={`p-4 rounded-xl border text-left transition-all ${
                      vendorForm.vendorType === 'B2C'
                        ? 'border-primary bg-primary/10 ring-2 ring-primary/20'
                        : 'border-border bg-card hover:bg-muted/50'
                    }`}
                  >
                    <User className={`w-6 h-6 mb-2 ${vendorForm.vendorType === 'B2C' ? 'text-primary' : 'text-muted-foreground'}`} />
                    <p className="font-bold text-sm text-foreground">B2C Retail Vendor</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">Doorstep scrap pickup riders, local kabadi collectors, small yards.</p>
                  </button>
                </div>
              </div>

              {/* Vendor Details */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold block mb-1">Vendor / Enterprise Name *</label>
                  <input
                    type="text"
                    className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    placeholder="e.g. CleanCycle Technologies Pvt Ltd"
                    value={vendorForm.name}
                    onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                  />
                  {formErrors.name && <p className="text-rose-500 text-[10px] mt-0.5">{formErrors.name}</p>}
                </div>

                <div>
                  <label className="font-semibold block mb-1">Primary Contact / Client Name *</label>
                  <input
                    type="text"
                    className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    placeholder="e.g. Priya Sharma"
                    value={vendorForm.contactPerson}
                    onChange={(e) => setVendorForm({ ...vendorForm, contactPerson: e.target.value })}
                  />
                  {formErrors.contactPerson && <p className="text-rose-500 text-[10px] mt-0.5">{formErrors.contactPerson}</p>}
                </div>

                <div>
                  <label className="font-semibold block mb-1">GSTIN Number <span className="font-normal text-muted-foreground">(optional)</span></label>
                  <input
                    type="text"
                    className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary font-mono"
                    placeholder="e.g. 27AAACU1234K1ZM"
                    value={vendorForm.gstNumber}
                    onChange={(e) => setVendorForm({ ...vendorForm, gstNumber: e.target.value.toUpperCase() })}
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Contact Email</label>
                  <input
                    type="email"
                    className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    placeholder="vendor@company.com"
                    value={vendorForm.email}
                    onChange={(e) => setVendorForm({ ...vendorForm, email: e.target.value })}
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Mobile Phone *</label>
                  <input
                    type="text"
                    className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    placeholder="+91 98000 00000"
                    value={vendorForm.phone}
                    onChange={(e) => setVendorForm({ ...vendorForm, phone: e.target.value })}
                  />
                </div>

                <div>
                  <label className="font-semibold block mb-1">Location / Hub City *</label>
                  <input
                    type="text"
                    className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    placeholder="e.g. Mumbai, Pune, Bangalore"
                    value={vendorForm.location}
                    onChange={(e) => setVendorForm({ ...vendorForm, location: e.target.value })}
                  />
                  {formErrors.location && <p className="text-rose-500 text-[10px] mt-0.5">{formErrors.location}</p>}
                </div>

                <div>
                  <label className="font-semibold block mb-1">Operational Address</label>
                  <input
                    type="text"
                    className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    placeholder="Plot / Street / Industrial Area"
                    value={vendorForm.address}
                    onChange={(e) => setVendorForm({ ...vendorForm, address: e.target.value })}
                  />
                </div>
              </div>

              {/* KYC Verification */}
              <div className="rounded-xl border border-primary/20 bg-primary/[0.035] p-4 space-y-3">
                <div className="flex items-center gap-2 font-bold text-foreground">
                  <ShieldAlert className="h-4 w-4 text-primary" />
                  <span>Identity KYC Verification</span>
                  <span className="ml-auto rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">Required</span>
                </div>
                <p className="text-[11px] text-muted-foreground">Verify one government identity document. Aadhaar or PAN is mandatory; GST registration is optional.</p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-semibold">Verification document</label>
                    <select
                      value={vendorForm.kycDocumentType}
                      onChange={(e) => setVendorForm({ ...vendorForm, kycDocumentType: e.target.value as 'AADHAAR' | 'PAN' })}
                      className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    >
                      <option value="AADHAAR">Aadhaar card</option>
                      <option value="PAN">PAN card</option>
                    </select>
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">{vendorForm.kycDocumentType === 'AADHAAR' ? 'Aadhaar number' : 'PAN number'} *</label>
                    <input
                      type="text"
                      className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs font-mono uppercase outline-none focus:border-primary"
                      placeholder={vendorForm.kycDocumentType === 'AADHAAR' ? 'XXXX XXXX 1234' : 'ABCDE1234F'}
                      value={vendorForm.kycDocumentNumber}
                      onChange={(e) => setVendorForm({ ...vendorForm, kycDocumentNumber: e.target.value.toUpperCase() })}
                    />
                    {formErrors.kycDocumentNumber && <p className="mt-0.5 text-[10px] text-rose-500">{formErrors.kycDocumentNumber}</p>}
                  </div>
                </div>
              </div>

              {vendorForm.vendorType === 'B2B' ? (
                <div className="space-y-4 rounded-xl border border-indigo-500/20 bg-indigo-500/[0.035] p-4">
                  <div className="flex items-start justify-between gap-3"><div><h4 className="font-bold text-foreground">B2B Business, Compliance & Traceability</h4><p className="mt-0.5 text-[11px] text-muted-foreground">Capture only the registrations relevant to this partner’s role. EPR and SPCB details are not applicable to every collector.</p></div><span className="rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-bold text-indigo-700 dark:text-indigo-300">B2B</span></div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <label className="grid gap-1 font-semibold">Partner role<select value={vendorForm.partnerRole} onChange={(event) => setVendorForm({ ...vendorForm, partnerRole: event.target.value as VendorForm['partnerRole'] })} className="h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"><option value="collector">Collection partner</option><option value="aggregator">Aggregator / MRF</option><option value="recycler">Recycler</option><option value="refurbisher">Refurbisher</option><option value="PRO">PRO</option></select></label>
                    <label className="grid gap-1 font-semibold">Legal entity<select value={vendorForm.legalEntityType} onChange={(event) => setVendorForm({ ...vendorForm, legalEntityType: event.target.value as VendorForm['legalEntityType'] })} className="h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"><option value="private_limited">Private limited</option><option value="llp">LLP</option><option value="partnership">Partnership</option><option value="proprietorship">Proprietorship</option><option value="other">Other</option></select></label>
                    <label className="grid gap-1 font-semibold">Company PAN<input value={vendorForm.companyPan} onChange={(event) => setVendorForm({ ...vendorForm, companyPan: event.target.value.toUpperCase() })} placeholder="ABCDE1234F" className="h-9 rounded-lg border border-input bg-background px-3 font-mono text-xs uppercase outline-none focus:border-primary" /></label>
                    <label className="grid gap-1 font-semibold">CIN / business registration no.<input value={vendorForm.cinOrRegistrationNumber} onChange={(event) => setVendorForm({ ...vendorForm, cinOrRegistrationNumber: event.target.value.toUpperCase() })} placeholder="Optional for proprietorships" className="h-9 rounded-lg border border-input bg-background px-3 font-mono text-xs uppercase outline-none focus:border-primary" /></label>
                    <label className="grid gap-1 font-semibold">EPR portal registration ID <span className="font-normal text-muted-foreground">(if applicable)</span><input value={vendorForm.eprRegistrationNumber} onChange={(event) => setVendorForm({ ...vendorForm, eprRegistrationNumber: event.target.value })} placeholder="CPCB / EPR registration ID" className="h-9 rounded-lg border border-input bg-background px-3 font-mono text-xs outline-none focus:border-primary" /></label>
                    <label className="grid gap-1 font-semibold">SPCB consent / authorization no.<input value={vendorForm.spcbAuthorizationNumber} onChange={(event) => setVendorForm({ ...vendorForm, spcbAuthorizationNumber: event.target.value })} placeholder="CTO / authorization reference" className="h-9 rounded-lg border border-input bg-background px-3 font-mono text-xs outline-none focus:border-primary" /></label>
                    <label className="grid gap-1 font-semibold">Authorization expiry<input type="date" value={vendorForm.authorizationExpiry} onChange={(event) => setVendorForm({ ...vendorForm, authorizationExpiry: event.target.value })} className="h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary" /></label>
                    <label className="grid gap-1 font-semibold">Invoice workflow<select value={vendorForm.invoiceWorkflow} onChange={(event) => setVendorForm({ ...vendorForm, invoiceWorkflow: event.target.value as 'standard' | 'e_invoice' })} className="h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"><option value="standard">Standard GST invoice</option><option value="e_invoice">e-Invoice / IRN workflow</option></select></label>
                  </div>
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={vendorForm.dataDestructionAvailable} onChange={(event) => setVendorForm({ ...vendorForm, dataDestructionAvailable: event.target.checked })} className="h-4 w-4 rounded border-input text-primary focus:ring-primary" /> Can issue device data-destruction / sanitisation certificate for IT assets</label>
                </div>
              ) : (
                <div className="space-y-4 rounded-xl border border-amber-500/20 bg-amber-500/[0.035] p-4">
                  <div className="flex items-start justify-between gap-3"><div><h4 className="font-bold text-foreground">B2C Pickup Execution</h4><p className="mt-0.5 text-[11px] text-muted-foreground">Set customer-facing proof and payment options before this partner receives doorstep pickup leads.</p></div><span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">B2C</span></div>
                  <div><p className="mb-2 font-semibold text-xs">Customer payout modes</p><div className="flex flex-wrap gap-2">{PAYOUT_OPTIONS.map((mode) => <button type="button" key={mode} onClick={() => togglePayoutMode(mode)} className={`rounded-lg border px-3 py-1.5 text-[11px] font-bold transition-colors ${vendorForm.payoutModes.includes(mode) ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground hover:border-primary/50'}`}>{mode}</button>)}</div></div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2"><label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-xs font-semibold"><input type="checkbox" checked={vendorForm.customerOtpRequired} onChange={(event) => setVendorForm({ ...vendorForm, customerOtpRequired: event.target.checked })} className="h-4 w-4 rounded border-input text-primary focus:ring-primary" /> Customer OTP required at handover</label><label className="flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-background px-3 py-2.5 text-xs font-semibold"><input type="checkbox" checked={vendorForm.pickupProofRequired} onChange={(event) => setVendorForm({ ...vendorForm, pickupProofRequired: event.target.checked })} className="h-4 w-4 rounded border-input text-primary focus:ring-primary" /> Pickup photo + weight proof required</label></div>
                </div>
              )}

              {/* Category Multi-select */}
              <div>
                <label className="font-bold text-foreground block mb-2">
                  Accepted Waste Categories (IT waste, E waste, Plastic, Rubber, Paper, Metal, Glass) *
                </label>
                <div className="flex flex-wrap gap-2">
                  {VENDOR_CATEGORIES.map((cat) => {
                    const isSelected = vendorForm.categories.includes(cat);
                    return (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => toggleFormCategory(cat)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                          isSelected
                            ? 'bg-primary text-primary-foreground border-primary shadow-sm'
                            : 'bg-card text-foreground border-border hover:bg-muted'
                        }`}
                      >
                        {isSelected && <CheckCircle2 className="w-3.5 h-3.5" />}
                        {cat}
                      </button>
                    );
                  })}
                </div>
                {formErrors.categories && <p className="text-rose-500 text-[10px] mt-1">{formErrors.categories}</p>}
              </div>

              {/* Operations, fleet and material handling */}
              <div className="rounded-xl border bg-card p-4 space-y-4">
                <div>
                  <h4 className="font-bold text-foreground">Operational Capacity & Coverage</h4>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">Use this to match the right vendor to each pickup, much like a dispatch marketplace.</p>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block font-semibold">Daily capacity</label>
                    <input type="text" value={vendorForm.dailyCapacity} onChange={(e) => setVendorForm({ ...vendorForm, dailyCapacity: e.target.value })} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary" placeholder="e.g. 2 tonnes / day" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Vehicle count</label>
                    <input type="number" min="0" value={vendorForm.vehicleCount} onChange={(e) => setVendorForm({ ...vendorForm, vehicleCount: e.target.value })} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary" />
                  </div>
                  <div>
                    <label className="mb-1 block font-semibold">Service radius (km)</label>
                    <input type="number" min="0" value={vendorForm.serviceRadiusKm} onChange={(e) => setVendorForm({ ...vendorForm, serviceRadiusKm: e.target.value })} className="h-9 w-full rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary" />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block font-semibold">Vehicle types</label>
                  <div className="flex flex-wrap gap-2">
                    {VEHICLE_OPTIONS.map((vehicle) => {
                      const selected = vendorForm.vehicleTypes.includes(vehicle);
                      return <button type="button" key={vehicle} onClick={() => toggleMultiValue('vehicleTypes', vehicle)} className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground hover:border-primary/50'}`}>{vehicle}</button>;
                    })}
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <label className="font-semibold">Materials they can collect</label>
                    <div className="flex rounded-lg bg-muted p-0.5 text-[10px] font-bold">
                      <button type="button" onClick={() => setVendorForm({ ...vendorForm, materialScope: 'all' })} className={`rounded-md px-2 py-1 ${vendorForm.materialScope === 'all' ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground'}`}>All materials</button>
                      <button type="button" onClick={() => setVendorForm({ ...vendorForm, materialScope: 'specific' })} className={`rounded-md px-2 py-1 ${vendorForm.materialScope === 'specific' ? 'bg-background text-primary shadow-sm' : 'text-muted-foreground'}`}>Specific</button>
                    </div>
                  </div>
                  {vendorForm.materialScope === 'all' ? <p className="rounded-lg bg-emerald-500/10 px-3 py-2 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">This vendor is eligible for every material category.</p> : (
                    <div className="flex flex-wrap gap-2">{MATERIAL_OPTIONS.map((material) => {
                      const selected = vendorForm.acceptedMaterials.includes(material);
                      return <button type="button" key={material} onClick={() => toggleMultiValue('acceptedMaterials', material)} className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-colors ${selected ? 'border-primary bg-primary text-primary-foreground' : 'border-border bg-background text-muted-foreground hover:border-primary/50'}`}>{selected && <CheckCircle2 className="mr-1 inline h-3 w-3" />}{material}</button>;
                    })}</div>
                  )}
                </div>
              </div>

              {/* Auto Credentials Generation */}
              <div className="p-4 bg-muted/40 rounded-xl border space-y-3">
                <div className="flex items-center gap-2 font-bold text-foreground">
                  <KeyRound className="w-4 h-4 text-primary" />
                  <span>Create Vendor Portal Login Credentials</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="font-semibold block mb-1">Login ID / Username</label>
                    <input
                      type="text"
                      className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary font-mono"
                      value={vendorForm.loginId}
                      onChange={(e) => setVendorForm({ ...vendorForm, loginId: e.target.value })}
                    />
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Temporary Initial Password</label>
                    <input
                      type="text"
                      className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary font-mono"
                      value={vendorForm.temporaryPassword}
                      onChange={(e) => setVendorForm({ ...vendorForm, temporaryPassword: e.target.value })}
                    />
                  </div>
                </div>
              </div>

              {/* Upload List of Documents */}
              <div className="p-4 bg-card rounded-xl border space-y-3">
                <div className="flex items-center gap-2 font-bold text-foreground">
                  <FileText className="w-4 h-4 text-emerald-600" />
                  <span>Company & Vendor Documents</span>
                </div>
                <p className="-mt-1 text-[11px] text-muted-foreground">Company documents are optional where not applicable. KYC proof is verified separately above.</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={vendorForm.hasGstDoc}
                      onChange={(e) => setVendorForm({ ...vendorForm, hasGstDoc: e.target.checked })}
                      className="rounded border-input text-primary"
                    />
                    GST Registration <span className="text-muted-foreground">(optional)</span>
                  </label>
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={vendorForm.hasPcbDoc}
                      onChange={(e) => setVendorForm({ ...vendorForm, hasPcbDoc: e.target.checked })}
                      className="rounded border-input text-primary"
                    />
                    PCB / EPR License
                  </label>
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={vendorForm.hasTradeDoc}
                      onChange={(e) => setVendorForm({ ...vendorForm, hasTradeDoc: e.target.checked })}
                      className="rounded border-input text-primary"
                    />
                    Trade License
                  </label>
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={vendorForm.hasIdDoc}
                      onChange={(e) => setVendorForm({ ...vendorForm, hasIdDoc: e.target.checked })}
                      className="rounded border-input text-primary"
                    />
                    Aadhaar / PAN KYC proof
                  </label>
                  <label className="flex items-center gap-2 text-xs">
                    <input
                      type="checkbox"
                      checked={vendorForm.hasBankDoc}
                      onChange={(e) => setVendorForm({ ...vendorForm, hasBankDoc: e.target.checked })}
                      className="rounded border-input text-primary"
                    />
                    Cancelled Cheque
                  </label>
                </div>
              </div>

              {/* Security Deposit and Initial Wallet */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="font-semibold block mb-1">Security Deposit Held (₹)</label>
                  <input
                    type="number"
                    className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    value={vendorForm.securityDeposit}
                    onChange={(e) => setVendorForm({ ...vendorForm, securityDeposit: e.target.value })}
                  />
                </div>
                <div>
                  <label className="font-semibold block mb-1">Opening Wallet Balance (₹)</label>
                  <input
                    type="number"
                    className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                    value={vendorForm.walletBalance}
                    onChange={(e) => setVendorForm({ ...vendorForm, walletBalance: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="flex shrink-0 items-center justify-end gap-3 border-t bg-muted/20 px-6 py-3">
              <Button variant="outline" onClick={() => setVendorModalOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddVendor}>
                Save & Activate Vendor
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Drawer */}
      <VendorDrawer
        vendor={selectedVendor}
        isOpen={isDrawerOpen}
        onClose={() => setDrawerOpen(false)}
        onUpdateVendor={handleUpdateVendor}
      />
    </motion.div>
  );
}
