import { Employee } from '../types';

export const mockEmployees: Employee[] = [
  {
    id: 'EMP-1001',
    name: 'Aarav Mehta',
    email: 'aarav.mehta@bwm.com',
    phone: '+91 98200 11223',
    department: 'Operations',
    designation: 'Operations Director',
    roleId: 'R-1',
    roleName: 'Super Admin',
    status: 'active',
    lastActive: 'Just now',
    avatarColor: 'hsl(215 80% 45%)'
  },
  {
    id: 'EMP-1002',
    name: 'Shreya Iyer',
    email: 'shreya.iyer@bwm.com',
    phone: '+91 98400 33445',
    department: 'Finance',
    designation: 'Lead Finance Controller',
    roleId: 'R-3',
    roleName: 'Finance Manager',
    status: 'active',
    lastActive: '12 mins ago',
    avatarColor: 'hsl(145 70% 35%)'
  },
  {
    id: 'EMP-1003',
    name: 'Rohan Deshmukh',
    email: 'rohan.deshmukh@bwm.com',
    phone: '+91 98900 55667',
    department: 'Logistics & Dispatch',
    designation: 'Senior Dispatch Supervisor',
    roleId: 'R-2',
    roleName: 'Operations Lead',
    status: 'active',
    lastActive: '25 mins ago',
    avatarColor: 'hsl(35 85% 45%)'
  },
  {
    id: 'EMP-1004',
    name: 'Ananya Roy',
    email: 'ananya.roy@bwm.com',
    phone: '+91 98300 77889',
    department: 'Customer Support',
    designation: 'Customer Success Specialist',
    roleId: 'R-4',
    roleName: 'Support Agent',
    status: 'active',
    lastActive: '1 hour ago',
    avatarColor: 'hsl(280 65% 45%)'
  },
  {
    id: 'EMP-1005',
    name: 'Kunal Singhania',
    email: 'kunal.singhania@bwm.com',
    phone: '+91 98100 99001',
    department: 'Compliance & Audit',
    designation: 'Vendor Verification Auditor',
    roleId: 'R-2',
    roleName: 'Operations Lead',
    status: 'active',
    lastActive: '3 hours ago',
    avatarColor: 'hsl(200 75% 40%)'
  },
  {
    id: 'EMP-1006',
    name: 'Deepak Sharma',
    email: 'deepak.sharma@bwm.com',
    phone: '+91 97110 22334',
    department: 'Field Logistics',
    designation: 'Pickup Field Coordinator',
    roleId: 'R-4',
    roleName: 'Support Agent',
    status: 'inactive',
    lastActive: '3 days ago',
    avatarColor: 'hsl(0 60% 45%)'
  }
];
