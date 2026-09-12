import { Role } from '../types';

export const mockRoles: Role[] = [
  { id: 'R-1', name: 'Admin', description: 'Full access to all modules and settings.', userCount: 3 },
  { id: 'R-2', name: 'Operations Manager', description: 'Manage vendors, customers, and bookings.', userCount: 8 },
  { id: 'R-3', name: 'Finance', description: 'Access to wallet, transactions, and commissions.', userCount: 5 },
  { id: 'R-4', name: 'Support', description: 'View access to most modules, can edit basic info.', userCount: 12 },
  { id: 'R-5', name: 'Viewer', description: 'Read-only access to specific analytics and reports.', userCount: 20 },
];
