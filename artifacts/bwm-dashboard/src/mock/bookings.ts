import { Booking } from '../types';

export const mockBookings: Booking[] = [
  {
    id: 'B-4001',
    bookingId: 'BKG-2026-9001',
    customerId: 'CUST-B2B-101',
    customerName: 'Infosys BPM Campus',
    vendorId: 'V-2001',
    vendorName: 'Apex E-Waste Recyclers Pvt Ltd',
    pickupDate: '2026-08-24',
    pickupTime: '10:30 AM',
    status: 'completed',
    estimatedPrice: 45000,
    finalPrice: 47200,
    material: 'Electronics',
    category: 'IT waste',
    weight: '1,450 kg',
    address: 'Electronics City, Hosur Road, Bangalore',
    timeline: [
      { status: 'pending', timestamp: '2026-08-23T09:00:00.000Z', description: 'Enterprise bulk pickup request placed' },
      { status: 'confirmed', timestamp: '2026-08-23T11:30:00.000Z', description: 'Apex E-Waste accepted booking' },
      { status: 'in-progress', timestamp: '2026-08-24T10:15:00.000Z', description: 'Vehicle dispatched to site' },
      { status: 'completed', timestamp: '2026-08-24T14:40:00.000Z', description: 'Digital weighbridge invoice verified and payout processed' }
    ]
  },
  {
    id: 'B-4002',
    bookingId: 'BKG-2026-9002',
    customerId: 'CUST-B2B-102',
    customerName: 'Tata Motors Assembly Unit 4',
    vendorId: 'V-2002',
    vendorName: 'GreenShield Polymer Scrap Co',
    pickupDate: '2026-08-25',
    pickupTime: '02:00 PM',
    status: 'in-progress',
    estimatedPrice: 78000,
    finalPrice: null,
    material: 'Plastic',
    category: 'Plastic',
    weight: '3,200 kg',
    address: 'Pimpri Works, Old Mumbai-Pune Highway, Pune',
    timeline: [
      { status: 'pending', timestamp: '2026-08-24T14:00:00.000Z', description: 'Industrial polymer scrap request created' },
      { status: 'confirmed', timestamp: '2026-08-24T15:20:00.000Z', description: 'Vendor scheduled slot' },
      { status: 'in-progress', timestamp: '2026-08-25T13:45:00.000Z', description: 'Truck arrived at gate' }
    ]
  },
  {
    id: 'B-4003',
    bookingId: 'BKG-2026-9003',
    customerId: 'CUST-B2C-201',
    customerName: 'Rajesh Kumar',
    vendorId: 'V-2003',
    vendorName: 'Metro Scrap Pickups & Sons',
    pickupDate: '2026-08-23',
    pickupTime: '11:00 AM',
    status: 'completed',
    estimatedPrice: 1200,
    finalPrice: 1350,
    material: 'Paper',
    category: 'Paper',
    weight: '45 kg',
    address: 'A-402, Sea Breeze Heights, Bandra West, Mumbai',
    timeline: [
      { status: 'pending', timestamp: '2026-08-22T18:00:00.000Z', description: 'Doorstep pickup requested' },
      { status: 'completed', timestamp: '2026-08-23T11:45:00.000Z', description: 'Scrap weighed and cash paid' }
    ]
  },
  {
    id: 'B-4004',
    bookingId: 'BKG-2026-9004',
    customerId: 'CUST-B2C-202',
    customerName: 'Priya Sharma',
    vendorId: 'V-2004',
    vendorName: 'RapidKabadi Doorstep Services',
    pickupDate: '2026-08-24',
    pickupTime: '04:30 PM',
    status: 'cancelled',
    estimatedPrice: 850,
    finalPrice: null,
    material: 'Mixed',
    category: 'Plastic',
    weight: '25 kg',
    address: 'Flat 12B, Green Park Extension, New Delhi',
    timeline: [
      { status: 'pending', timestamp: '2026-08-24T10:00:00.000Z', description: 'Booking initiated' },
      { status: 'cancelled', timestamp: '2026-08-24T16:00:00.000Z', description: 'Cancelled by vendor - no agent assigned (Flagged in Fraud Detection)' }
    ]
  },
  {
    id: 'B-4005',
    bookingId: 'BKG-2026-9005',
    customerId: 'CUST-B2B-103',
    customerName: 'Reliance Retail Distribution Hub',
    vendorId: 'V-2006',
    vendorName: 'EcoKraft Paper Recyclers',
    pickupDate: '2026-08-25',
    pickupTime: '09:00 AM',
    status: 'confirmed',
    estimatedPrice: 52000,
    finalPrice: null,
    material: 'Paper',
    category: 'Paper',
    weight: '4,000 kg',
    address: 'Bhiwandi Logistics Park, Thane, Mumbai',
    timeline: [
      { status: 'pending', timestamp: '2026-08-24T16:30:00.000Z', description: 'Corrugated carton scrap pickup created' },
      { status: 'confirmed', timestamp: '2026-08-25T08:00:00.000Z', description: 'EcoKraft Paper confirmed pickup' }
    ]
  },
  {
    id: 'B-4006',
    bookingId: 'BKG-2026-9006',
    customerId: 'CUST-B2B-104',
    customerName: 'Wipro Technologies SEZ',
    vendorId: 'V-2005',
    vendorName: 'Silicon City IT Asset Disposal',
    pickupDate: '2026-08-22',
    pickupTime: '11:00 AM',
    status: 'completed',
    estimatedPrice: 95000,
    finalPrice: 98400,
    material: 'Electronics',
    category: 'IT waste',
    weight: '850 kg',
    address: 'Sector 126, Expressway, Noida / Delhi NCR',
    timeline: [
      { status: 'completed', timestamp: '2026-08-22T16:00:00.000Z', description: 'Data sanitization certificate issued and scrap recycled' }
    ]
  }
];

