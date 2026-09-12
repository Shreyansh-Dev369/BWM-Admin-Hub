import {
  LayoutDashboard,
  BarChart3,
  Store,
  Users,
  CalendarCheck,
  Package2,
  Package,
  Wallet,
  ArrowLeftRight,
  Percent,
  FileBarChart,
  Bell,
  ShieldCheck,
  Settings,
  FileEdit,
  FileCheck2,
  UserCheck,
  UserCog
} from 'lucide-react';

export const NAVIGATION = [
  {
    label: 'MAIN',
    items: [
      { name: 'Dashboard', href: '/', icon: LayoutDashboard },
      { name: 'Analytics', href: '/analytics', icon: BarChart3 },
    ],
  },
  {
    label: 'MANAGEMENT',
    items: [
      { name: 'Registration Approvals', href: '/approvals', icon: UserCheck, badge: '3 Pending' },
      { name: 'Vendors (DB)', href: '/vendors', icon: Store },
      { name: 'Customers (B2B/B2C)', href: '/customers', icon: Users },
      { name: 'Bookings & Orders', href: '/bookings', icon: CalendarCheck },
      { name: 'Products & Forms', href: '/products', icon: Package, badge: 'Dynamic' },
      { name: 'Submissions', href: '/form-submissions', icon: FileCheck2 },
      { name: 'Materials Catalog', href: '/materials', icon: Package2 },
    ],
  },
  {
    label: 'FINANCE',
    items: [
      { name: 'Wallet & Deposits', href: '/wallet', icon: Wallet },
      { name: 'Transaction History', href: '/transactions', icon: ArrowLeftRight },
      { name: 'Commission Tracking', href: '/commission', icon: Percent },
      { name: 'Reports & Analytics', href: '/reports', icon: FileBarChart },
    ],
  },
  {
    label: 'SYSTEM & TEAM',
    items: [
      { name: 'Backend Team & Roles', href: '/team', icon: UserCog },
      { name: 'Notifications', href: '/notifications', icon: Bell, badge: 3 },
      { name: 'Settings', href: '/settings', icon: Settings },
    ],
  },
];

