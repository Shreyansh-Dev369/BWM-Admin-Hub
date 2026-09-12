import { RegistrationRequest } from '../types';

export const mockRegistrations: RegistrationRequest[] = [
  {
    id: 'REG-2026-081',
    applicantType: 'vendor',
    vendorType: 'B2B',
    name: 'Horizon Plastic Granules LLP',
    email: 'compliance@horizonplastic.com',
    phone: '+91 98230 44112',
    location: 'Mumbai, Maharashtra',
    categories: ['Plastic', 'Rubber'],
    gstNumber: '27AAHFH5521M1ZN',
    submittedAt: '2026-08-25T08:15:00.000Z',
    status: 'pending',
    documents: [
      { id: 'reg-doc-1', name: 'GSTIN Certificate', type: 'GSTIN', documentNumber: '27AAHFH5521M1ZN', status: 'pending', uploadedAt: '2026-08-25' },
      { id: 'reg-doc-2', name: 'State Pollution Board EPR Auth', type: 'PCB_AUTH', documentNumber: 'MPCB/EPR/2026/089', status: 'pending', uploadedAt: '2026-08-25' },
      { id: 'reg-doc-3', name: 'Factory License', type: 'TRADE_LICENSE', documentNumber: 'DIS-MAH-2026-11', status: 'pending', uploadedAt: '2026-08-25' },
      { id: 'reg-doc-4', name: 'Authorized Signatory PAN', type: 'PAN', documentNumber: 'AAHFH5521M', status: 'pending', uploadedAt: '2026-08-25' }
    ]
  },
  {
    id: 'REG-2026-082',
    applicantType: 'vendor',
    vendorType: 'B2C',
    name: 'QuickScrap Pickup Express',
    email: 'rahul.quickscrap@gmail.com',
    phone: '+91 98440 88776',
    location: 'Bangalore, Karnataka',
    categories: ['Paper', 'Plastic', 'E waste', 'Metal'],
    submittedAt: '2026-08-24T17:40:00.000Z',
    status: 'pending',
    documents: [
      { id: 'reg-doc-5', name: 'Aadhaar Card Copy', type: 'AADHAAR', documentNumber: 'XXXX-XXXX-7781', status: 'pending', uploadedAt: '2026-08-24' },
      { id: 'reg-doc-6', name: 'Bank Account Passbook / Cheque', type: 'BANK_PROOF', documentNumber: 'ICIC0002144', status: 'pending', uploadedAt: '2026-08-24' },
      { id: 'reg-doc-7', name: 'Trade License / Shop Act', type: 'TRADE_LICENSE', documentNumber: 'BBMP/2026/TR-99', status: 'pending', uploadedAt: '2026-08-24' }
    ]
  },
  {
    id: 'REG-2026-083',
    applicantType: 'customer',
    customerType: 'B2B',
    name: 'Godrej Properties Construction Site 9',
    email: 'procurement.site9@godrejproperties.com',
    phone: '+91 22 6160 0000',
    location: 'Pune, Maharashtra',
    gstNumber: '27AAACG1209R1ZT',
    submittedAt: '2026-08-24T12:10:00.000Z',
    status: 'pending',
    documents: [
      { id: 'reg-doc-8', name: 'Corporate GSTIN Certificate', type: 'GSTIN', documentNumber: '27AAACG1209R1ZT', status: 'pending', uploadedAt: '2026-08-24' },
      { id: 'reg-doc-9', name: 'Company Board Authorization Letter', type: 'CORP_AUTH', documentNumber: 'GPL-AUTH-2026-09', status: 'pending', uploadedAt: '2026-08-24' }
    ]
  },
  {
    id: 'REG-2026-080',
    applicantType: 'vendor',
    vendorType: 'B2B',
    name: 'Apex E-Waste Recyclers Pvt Ltd',
    email: 'operations@apexewaste.in',
    phone: '+91 98201 44521',
    location: 'Mumbai, Maharashtra',
    categories: ['E waste', 'IT waste', 'Metal'],
    submittedAt: '2026-08-20T10:00:00.000Z',
    status: 'approved',
    generatedLoginId: 'VEND_APEX_2001',
    documents: []
  },
  {
    id: 'REG-2026-079',
    applicantType: 'vendor',
    vendorType: 'B2C',
    name: 'Shady Metals Traders',
    email: 'fake@shadymetals.net',
    phone: '+91 99000 00001',
    location: 'Delhi',
    categories: ['Metal'],
    submittedAt: '2026-08-19T14:20:00.000Z',
    status: 'rejected',
    rejectionReason: 'Invalid PCB certification and mismatch in GSTIN entity name.',
    documents: []
  }
];
