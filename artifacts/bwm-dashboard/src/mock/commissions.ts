import { Commission } from '../types';

export const mockCommissions: Commission[] = Array.from({ length: 30 }, (_, i) => ({
  id: `COM-70${i}`,
  vendorId: `V-20${i % 20}`,
  vendorName: `Vendor ${i % 20}`,
  bookingId: `BKG-2023-${4000 + i}`,
  bookingAmount: Math.floor(Math.random() * 10000) + 1000,
  commissionPercentage: 10,
  commissionAmount: Math.floor((Math.random() * 10000) + 1000) * 0.1,
  status: ['paid', 'pending', 'processing'][i % 3] as any,
  settlementDate: new Date(Date.now() - Math.random() * 1000000000).toISOString(),
}));
