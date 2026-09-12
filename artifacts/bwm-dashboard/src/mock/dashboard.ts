export const kpiData = {
  totalRevenue: { value: 2847293, change: 12.5, trend: 'up' },
  totalVendors: { value: 342, change: 8.2, trend: 'up' },
  totalCustomers: { value: 12847, change: 15.3, trend: 'up' },
  todayBookings: { value: 127, change: -3.1, trend: 'down' },
  pendingApprovals: { value: 23, change: 5, trend: 'up' },
  activeVendors: { value: 298, change: 4.7, trend: 'up' },
  walletBalance: { value: 543210, change: 9.8, trend: 'up' },
  monthlyCommission: { value: 84320, change: 11.2, trend: 'up' },
};

export const revenueData = [
  { month: 'Jan', revenue: 150000, target: 140000 },
  { month: 'Feb', revenue: 165000, target: 150000 },
  { month: 'Mar', revenue: 180000, target: 160000 },
  { month: 'Apr', revenue: 175000, target: 170000 },
  { month: 'May', revenue: 195000, target: 180000 },
  { month: 'Jun', revenue: 210000, target: 190000 },
  { month: 'Jul', revenue: 225000, target: 200000 },
  { month: 'Aug', revenue: 240000, target: 210000 },
  { month: 'Sep', revenue: 235000, target: 220000 },
  { month: 'Oct', revenue: 255000, target: 230000 },
  { month: 'Nov', revenue: 280000, target: 240000 },
  { month: 'Dec', revenue: 295000, target: 250000 },
];

export const bookingData = Array.from({ length: 30 }, (_, i) => ({
  day: `Day ${i + 1}`,
  bookings: Math.floor(Math.random() * 50) + 100
}));

export const vendorGrowthData = [
  { month: 'Jan', new: 10, total: 150 },
  { month: 'Feb', new: 15, total: 165 },
  { month: 'Mar', new: 12, total: 177 },
  { month: 'Apr', new: 18, total: 195 },
  { month: 'May', new: 22, total: 217 },
  { month: 'Jun', new: 25, total: 242 },
  { month: 'Jul', new: 30, total: 272 },
  { month: 'Aug', new: 28, total: 300 },
  { month: 'Sep', new: 35, total: 335 },
  { month: 'Oct', new: 40, total: 375 },
  { month: 'Nov', new: 45, total: 420 },
  { month: 'Dec', new: 50, total: 470 },
];

export const orderStatusData = [
  { name: 'Completed', value: 4500 },
  { name: 'Pending', value: 850 },
  { name: 'In Progress', value: 1200 },
  { name: 'Cancelled', value: 350 },
];

export const recentActivity = [
  { id: 1, type: 'vendor_approved', title: 'Vendor Approved', description: 'TechRecycle Ltd was approved.', time: '10 min ago' },
  { id: 2, type: 'large_booking', title: 'Large Booking', description: '500kg Metal scrap booked in Mumbai.', time: '25 min ago' },
  { id: 3, type: 'payout_processed', title: 'Payout Processed', description: '₹45,000 processed for GreenScrap.', time: '1 hour ago' },
  { id: 4, type: 'new_customer', title: 'New Customer', description: 'Rajesh Kumar joined the platform.', time: '2 hours ago' },
  { id: 5, type: 'wallet_recharge', title: 'Wallet Recharge', description: 'EcoMetals recharged ₹10,000.', time: '3 hours ago' },
];

export const recentTransactions = [
  { id: 'TRX-9382', vendor: 'TechRecycle Ltd', amount: 15000, status: 'success', date: '2023-10-25' },
  { id: 'TRX-9383', vendor: 'GreenScrap Co', amount: 8500, status: 'success', date: '2023-10-25' },
  { id: 'TRX-9384', vendor: 'MetalWorks India', amount: 32000, status: 'pending', date: '2023-10-25' },
  { id: 'TRX-9385', vendor: 'EcoMetals', amount: 4500, status: 'failed', date: '2023-10-24' },
  { id: 'TRX-9386', vendor: 'PaperBack', amount: 12000, status: 'success', date: '2023-10-24' },
];

export const pendingApprovals = [
  { id: 'V-101', name: 'ScrapMasters', type: 'Mixed', location: 'Delhi', date: '2023-10-25' },
  { id: 'V-102', name: 'E-Waste Solutions', type: 'Electronics', location: 'Bangalore', date: '2023-10-24' },
  { id: 'V-103', name: 'Pune Metals', type: 'Metal', location: 'Pune', date: '2023-10-24' },
];

export const topVendors = [
  { id: 'V-001', name: 'TechRecycle Ltd', revenue: 450000, orders: 150, rating: 4.9 },
  { id: 'V-002', name: 'GreenScrap Co', revenue: 380000, orders: 120, rating: 4.8 },
  { id: 'V-003', name: 'MetalWorks India', revenue: 350000, orders: 110, rating: 4.7 },
  { id: 'V-004', name: 'EcoMetals', revenue: 290000, orders: 95, rating: 4.6 },
  { id: 'V-005', name: 'PaperBack', revenue: 210000, orders: 85, rating: 4.5 },
];

export const aiInsights = [
  { id: 'ins-1', text: 'Copper demand is up 18% in your region over the last 48 hours.', severity: 'info', category: 'Market Trend', confidence: 94, timestamp: '10 mins ago' },
  { id: 'ins-2', text: 'Plastic scrap prices are expected to drop by 5% next week.', severity: 'warning', category: 'Price Forecast', confidence: 82, timestamp: '2 hours ago' },
  { id: 'ins-3', text: 'Vendor completion rate dropped below 80% for E-Waste Solutions.', severity: 'critical', category: 'Vendor Alert', confidence: 99, timestamp: '3 hours ago' },
  { id: 'ins-4', text: 'Battery recycling volume is trending up 25% month-over-month.', severity: 'info', category: 'Volume Growth', confidence: 88, timestamp: '5 hours ago' },
  { id: 'ins-5', text: 'Peak booking hours have shifted from 10 AM to 2 PM this week.', severity: 'info', category: 'Operations', confidence: 91, timestamp: '1 day ago' },
];

export const aiRecommendations = [
  { id: 'rec-1', title: 'Adjust Copper Pricing', description: 'Increase copper buying price by 2% to capture the current demand spike and outbid competitors.', impact: 'high', action: 'Update Pricing' },
  { id: 'rec-2', title: 'Review E-Waste Solutions', description: 'Schedule a check-in call regarding their recent drop in order completion rate.', impact: 'medium', action: 'Contact Vendor' },
  { id: 'rec-3', title: 'Promote Battery Recycling', description: 'Run a targeted campaign for battery collection to capitalize on the growing volume trend.', impact: 'medium', action: 'Create Campaign' },
];

