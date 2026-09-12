import { Notification } from '../types';

export const mockNotifications: Notification[] = Array.from({ length: 20 }, (_, i) => ({
  id: `NOT-80${i}`,
  type: ['system', 'wallet', 'vendor', 'booking'][i % 4] as any,
  title: [
    'System Update Completed',
    'Low Wallet Balance',
    'New Vendor Registration',
    'Large Booking Alert',
  ][i % 4],
  description: 'This is a description for the notification. It provides more details.',
  timestamp: new Date(Date.now() - Math.random() * 86400000).toISOString(),
  read: i % 3 === 0,
}));
