export type BusinessType = 'Electronics' | 'Metal' | 'Plastic' | 'Paper' | 'Mixed';
export type VendorCategory = 'IT waste' | 'E waste' | 'Plastic' | 'Rubber' | 'Paper' | 'Metal' | 'Glass';
export type Status = 'active' | 'pending' | 'suspended' | 'blocked';
export type BookingStatus = 'pending' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
export type PaymentMethod = 'cash' | 'wallet' | 'UPI' | 'bank';
export type CommissionStatus = 'paid' | 'pending' | 'processing';

export interface VendorDocument {
  id: string;
  name: string;
  type: string;
  documentNumber?: string;
  url?: string;
  status: 'verified' | 'pending' | 'rejected';
  uploadedAt: string;
}

export interface VendorCredentials {
  loginId: string;
  temporaryPassword?: string;
  status: 'active' | 'temporary' | 'locked';
  lastLogin?: string;
}

export interface VendorOperationalProfile {
  contactPerson?: string;
  kycDocumentType?: 'AADHAAR' | 'PAN';
  kycDocumentNumber?: string;
  dailyCapacity?: string;
  vehicleCount?: number;
  vehicleTypes?: string[];
  serviceRadiusKm?: number;
  materialScope?: 'all' | 'specific';
  acceptedMaterials?: string[];
}

export interface VendorComplianceProfile {
  partnerRole?: 'collector' | 'aggregator' | 'recycler' | 'refurbisher' | 'PRO';
  legalEntityType?: 'proprietorship' | 'partnership' | 'private_limited' | 'llp' | 'other';
  companyPan?: string;
  cinOrRegistrationNumber?: string;
  eprRegistrationNumber?: string;
  spcbAuthorizationNumber?: string;
  authorizationExpiry?: string;
  invoiceWorkflow?: 'standard' | 'e_invoice';
  dataDestructionAvailable?: boolean;
}

export interface VendorPickupProfile {
  payoutModes?: Array<'UPI' | 'bank' | 'cash'>;
  availability?: 'available' | 'limited' | 'offline';
  pickupProofRequired?: boolean;
  customerOtpRequired?: boolean;
}

export interface Vendor {
  id: string;
  name: string;
  vendorType: 'B2B' | 'B2C';
  businessType: BusinessType;
  categories: VendorCategory[];
  location: string;
  walletBalance: number;
  securityDeposit: number;
  status: Status;
  isBlacklisted: boolean;
  blacklistReason?: string;
  rating: number;
  totalOrders: number;
  completionRate: number;
  cancellationCount: number;
  fraudRiskScore: 'low' | 'medium' | 'high';
  kyc: 'verified' | 'pending' | 'rejected';
  joinDate: string;
  email: string;
  phone: string;
  address: string;
  avatarColor: string;
  gstNumber?: string;
  documents?: VendorDocument[];
  credentials?: VendorCredentials;
  operationalProfile?: VendorOperationalProfile;
  complianceProfile?: VendorComplianceProfile;
  pickupProfile?: VendorPickupProfile;
}

export interface Customer {
  id: string;
  name: string;
  customerType: 'B2B' | 'B2C';
  companyName?: string;
  gstNumber?: string;
  email: string;
  phone: string;
  location: string;
  address?: string;
  totalBookings: number;
  totalSpent: number;
  status: 'active' | 'inactive';
  joinDate: string;
  avatarColor: string;
}

export interface Booking {
  id: string;
  bookingId: string;
  customerId: string;
  customerName: string;
  vendorId: string;
  vendorName: string;
  pickupDate: string;
  pickupTime: string;
  status: BookingStatus;
  estimatedPrice: number;
  finalPrice: number | null;
  material: BusinessType;
  category?: VendorCategory;
  weight: string;
  address: string;
  timeline: { status: BookingStatus; timestamp: string; description: string }[];
}

export interface Transaction {
  id: string;
  transactionId: string;
  customerId: string;
  customerName: string;
  vendorId: string;
  vendorName: string;
  amount: number;
  paymentMethod: PaymentMethod;
  paymentModeCategory?: 'Cash' | 'Online';
  status: 'success' | 'failed' | 'pending';
  commission: number;
  invoiceStatus: 'generated' | 'pending';
  date: string;
}

export interface Commission {
  id: string;
  vendorId: string;
  vendorName: string;
  bookingId: string;
  bookingAmount: number;
  commissionPercentage: number;
  commissionAmount: number;
  status: CommissionStatus;
  settlementDate: string;
}

export interface WalletTransaction {
  id: string;
  vendorId: string;
  vendorName: string;
  type: 'credit' | 'debit';
  amount: number;
  balanceAfter: number;
  description: string;
  date: string;
  referenceId?: string;
}

export interface Notification {
  id: string;
  type: 'system' | 'wallet' | 'vendor' | 'booking' | 'approval' | 'security' | 'ai';
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  metadata?: Record<string, any>;
}

export interface Employee {
  id: string;
  name: string;
  email: string;
  phone: string;
  department: string;
  designation: string;
  roleId: string;
  roleName: string;
  status: 'active' | 'inactive';
  lastActive: string;
  avatarColor: string;
}

export interface RegistrationRequest {
  id: string;
  applicantType: 'vendor' | 'customer';
  vendorType?: 'B2B' | 'B2C';
  customerType?: 'B2B' | 'B2C';
  name: string;
  email: string;
  phone: string;
  location: string;
  categories?: VendorCategory[];
  gstNumber?: string;
  documents: VendorDocument[];
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  rejectionReason?: string;
  generatedLoginId?: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  userCount: number;
}

export interface KpiMetric {
  value: number;
  change: number;
  trend: 'up' | 'down';
}
