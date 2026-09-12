import { WalletTransaction } from '../types';

export const mockWalletTransactions: WalletTransaction[] = Array.from({ length: 30 }, (_, i) => ({
  id: `WT-50${i}`,
  vendorId: `V-20${i % 20}`,
  vendorName: `Vendor ${i % 20}`,
  type: i % 2 === 0 ? 'credit' : 'debit',
  amount: Math.floor(Math.random() * 10000) + 500,
  balanceAfter: Math.floor(Math.random() * 50000) + 5000,
  description: i % 2 === 0 ? 'Wallet Recharge' : 'Commission Deduction',
  date: new Date(Date.now() - Math.random() * 1000000000).toISOString(),
}));
