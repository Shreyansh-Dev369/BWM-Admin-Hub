import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Customer } from '@/types';
import { X, MapPin, Phone, Mail, Calendar, Building2, History, UserCheck, Edit3, CheckCircle2 } from 'lucide-react';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { AvatarWithFallback } from '@/components/shared/AvatarWithFallback';
import { formatCurrency, formatDate } from '@/lib/formatters';
import { Button } from '@/components/ui/button';
import { mockBookings } from '@/mock/bookings';
import { useToast } from '@/hooks/use-toast';

interface CustomerDrawerProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdateCustomer?: (updated: Customer) => void;
}

export function CustomerDrawer({ customer, isOpen, onClose, onUpdateCustomer }: CustomerDrawerProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'manage'>('profile');
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editLocation, setEditLocation] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editCompany, setEditCompany] = useState('');
  const [editGst, setEditGst] = useState('');

  if (!customer) return null;

  const customerBookings = mockBookings.filter(b => b.customerId === customer.id);

  const startEdit = () => {
    setEditName(customer.name);
    setEditPhone(customer.phone);
    setEditLocation(customer.location);
    setEditAddress(customer.address || '');
    setEditCompany(customer.companyName || '');
    setEditGst(customer.gstNumber || '');
    setIsEditing(true);
  };

  const handleSaveProfile = () => {
    const updated: Customer = {
      ...customer,
      name: editName.trim() || customer.name,
      phone: editPhone.trim() || customer.phone,
      location: editLocation.trim() || customer.location,
      address: editAddress.trim() || customer.address,
      companyName: editCompany.trim() || customer.companyName,
      gstNumber: editGst.trim().toUpperCase() || customer.gstNumber,
    };
    onUpdateCustomer?.(updated);
    setIsEditing(false);
    toast({
      title: 'Customer Profile Updated',
      description: `Details for ${updated.name} have been updated successfully.`
    });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm"
            onClick={onClose}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 right-0 z-50 w-full sm:w-[500px] bg-card border-l border-border flex flex-col shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-border shrink-0 bg-background/95">
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold ${customer.customerType === 'B2B' ? 'bg-indigo-500/10 text-indigo-600 border border-indigo-500/20' : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20'}`}>
                  {customer.customerType} User
                </span>
                <StatusBadge status={customer.status} />
              </div>
              <button onClick={onClose} className="p-1 rounded-md text-muted-foreground hover:bg-muted transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Identity Bar */}
            <div className="p-5 border-b border-border bg-muted/10 shrink-0">
              <div className="flex items-center gap-4">
                <AvatarWithFallback 
                  name={customer.name} 
                  color={customer.avatarColor}
                  className="w-14 h-14 text-xl shrink-0 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="text-lg font-bold text-foreground truncate">{customer.name}</h3>
                  <p className="text-xs text-muted-foreground font-mono mt-0.5">
                    {customer.id} • {customer.location}
                  </p>
                  {customer.companyName && (
                    <p className="text-xs text-primary font-semibold flex items-center gap-1 mt-1">
                      <Building2 className="w-3.5 h-3.5" /> {customer.companyName}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex px-4 border-b border-border shrink-0 gap-2 bg-background/50 text-xs font-medium">
              <button 
                className={`py-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 ${activeTab === 'profile' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('profile')}
              >
                <UserCheck className="w-3.5 h-3.5" /> Profile Overview
              </button>
              <button 
                className={`py-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 ${activeTab === 'orders' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                onClick={() => setActiveTab('orders')}
              >
                <History className="w-3.5 h-3.5" /> Order History ({customerBookings.length})
              </button>
              <button 
                className={`py-3 px-2 border-b-2 transition-colors flex items-center gap-1.5 ${activeTab === 'manage' ? 'border-primary text-primary font-bold' : 'border-transparent text-muted-foreground hover:text-foreground'}`}
                onClick={() => { setActiveTab('manage'); if (!isEditing) startEdit(); }}
              >
                <Edit3 className="w-3.5 h-3.5" /> Manage User Profile
              </button>
            </div>

            {/* Tab Contents */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5 scrollbar-hide text-xs">
              {activeTab === 'profile' && (
                <div className="space-y-5">
                  <div className="bg-card border border-border rounded-xl p-4 space-y-3">
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">Contact & Site Info</h4>
                    <div className="space-y-2.5 text-sm">
                      <div className="flex items-center gap-3">
                        <Phone className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="font-medium">{customer.phone}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4 text-muted-foreground shrink-0" />
                        <span className="font-medium">{customer.email}</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                        <span className="font-medium">{customer.address || customer.location}</span>
                      </div>
                      {customer.gstNumber && (
                        <div className="flex items-center gap-3 pt-1">
                          <span className="text-xs text-muted-foreground font-semibold">Corporate GSTIN:</span>
                          <span className="font-mono text-xs font-bold text-foreground">{customer.gstNumber}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-muted/30 p-3.5 rounded-xl border border-border">
                      <p className="text-xs text-muted-foreground mb-1">Total Scrap Bookings</p>
                      <p className="text-xl font-bold text-foreground">{customer.totalBookings}</p>
                    </div>
                    <div className="bg-muted/30 p-3.5 rounded-xl border border-border">
                      <p className="text-xs text-muted-foreground mb-1">Total Payout Volume</p>
                      <p className="text-xl font-bold text-foreground">{formatCurrency(customer.totalSpent)}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-muted-foreground pt-2">
                    <Calendar className="w-4 h-4" />
                    <span>Member registered on {formatDate(customer.joinDate)}</span>
                  </div>
                </div>
              )}

              {activeTab === 'orders' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-foreground">Scrap Disposal / Pickup Orders</h4>
                    <p className="text-xs text-muted-foreground">Historical scrap bookings placed by this user.</p>
                  </div>

                  {customerBookings.length === 0 ? (
                    <div className="p-8 text-center bg-muted/20 border border-dashed rounded-xl text-muted-foreground text-xs">
                      No past bookings found for this customer.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {customerBookings.map((b) => (
                        <div key={b.id} className="bg-card border border-border rounded-xl p-3.5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-xs font-bold text-foreground">{b.bookingId}</span>
                            <StatusBadge status={b.status} />
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground">
                            <div>
                              <span className="block text-[10px] uppercase">Assigned Vendor</span>
                              <span className="font-semibold text-foreground">{b.vendorName}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] uppercase">Material & Quantity</span>
                              <span className="font-semibold text-foreground">{b.material} • {b.weight}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] uppercase">Pickup Date</span>
                              <span className="font-medium text-foreground">{b.pickupDate}</span>
                            </div>
                            <div>
                              <span className="block text-[10px] uppercase">Settled Price</span>
                              <span className="font-bold text-foreground">{formatCurrency(b.finalPrice || b.estimatedPrice)}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'manage' && (
                <div className="space-y-4 bg-card border border-border rounded-xl p-4">
                  <h4 className="text-sm font-bold text-foreground">Edit User Profile Details</h4>
                  
                  <div className="space-y-3">
                    <div>
                      <label className="font-semibold block mb-1">Customer / Contact Name</label>
                      <input
                        type="text"
                        className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                    </div>

                    {customer.customerType === 'B2B' && (
                      <>
                        <div>
                          <label className="font-semibold block mb-1">Company / Enterprise Name</label>
                          <input
                            type="text"
                            className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                            value={editCompany}
                            onChange={(e) => setEditCompany(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="font-semibold block mb-1">GSTIN Number</label>
                          <input
                            type="text"
                            className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary font-mono"
                            value={editGst}
                            onChange={(e) => setEditGst(e.target.value.toUpperCase())}
                          />
                        </div>
                      </>
                    )}

                    <div>
                      <label className="font-semibold block mb-1">Phone Number</label>
                      <input
                        type="text"
                        className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        value={editPhone}
                        onChange={(e) => setEditPhone(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="font-semibold block mb-1">City / Region</label>
                      <input
                        type="text"
                        className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        value={editLocation}
                        onChange={(e) => setEditLocation(e.target.value)}
                      />
                    </div>

                    <div>
                      <label className="font-semibold block mb-1">Full Pickup Address</label>
                      <input
                        type="text"
                        className="w-full h-9 rounded-lg border border-input bg-background px-3 text-xs outline-none focus:border-primary"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                      />
                    </div>

                    <div className="pt-2 flex justify-end gap-2">
                      <Button size="sm" variant="outline" onClick={() => setActiveTab('profile')}>Cancel</Button>
                      <Button size="sm" onClick={handleSaveProfile}>Save Changes</Button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Bottom bar */}
            <div className="p-4 border-t border-border bg-muted/20 shrink-0 flex justify-between items-center">
              <Button 
                variant="outline" 
                size="sm"
                className={customer.status === 'active' ? 'text-amber-600' : 'text-emerald-600'}
                onClick={() => {
                  const nextStatus = customer.status === 'active' ? 'inactive' : 'active';
                  onUpdateCustomer?.({ ...customer, status: nextStatus });
                  toast({ title: 'Status Updated', description: `Customer is now ${nextStatus}.` });
                }}
              >
                {customer.status === 'active' ? 'Deactivate User' : 'Activate User'}
              </Button>
              <Button size="sm" onClick={onClose}>Close</Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
