import { useParams, Link } from 'wouter';
import { motion } from 'framer-motion';
import { mockBookings } from '@/mock/bookings';
import { PageHeader } from '@/components/shared';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { formatCurrency, formatDate, formatDateTime } from '@/lib/formatters';
import { ArrowLeft, User, Store, MapPin, Scale, Banknote, CalendarClock, Package, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export function BookingDetail() {
  const { id } = useParams();
  const booking = mockBookings.find(b => b.id === id) || mockBookings[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex items-center gap-4 mb-2">
        <Link href="/bookings" className="p-2 -ml-2 rounded-full hover:bg-muted text-muted-foreground transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold tracking-tight text-foreground flex items-center gap-3">
          Booking <span className="font-mono text-muted-foreground text-lg ml-1">{booking.bookingId}</span>
          <StatusBadge status={booking.status} className="ml-2 text-sm" />
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center text-muted-foreground">
                  <User className="w-4 h-4 mr-2" /> Customer Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-semibold text-lg">{booking.customerName}</div>
                <div className="text-sm text-muted-foreground mt-1">{booking.customerId}</div>
                <div className="flex items-start gap-2 mt-4 text-sm">
                  <MapPin className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
                  <span>{booking.address}</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium flex items-center text-muted-foreground">
                  <Store className="w-4 h-4 mr-2" /> Vendor Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="font-semibold text-lg">{booking.vendorName}</div>
                <div className="text-sm text-muted-foreground mt-1">{booking.vendorId}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Pickup Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                <div>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mb-1">
                    <CalendarClock className="w-4 h-4" /> Date
                  </p>
                  <p className="font-medium">{formatDate(booking.pickupDate)}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mb-1">
                    <Clock className="w-4 h-4" /> Time Slot
                  </p>
                  <p className="font-medium">{booking.pickupTime}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mb-1">
                    <Package className="w-4 h-4" /> Material
                  </p>
                  <p className="font-medium">{booking.material}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mb-1">
                    <Scale className="w-4 h-4" /> Est. Weight
                  </p>
                  <p className="font-medium">{booking.weight}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column - Summary & Timeline */}
        <div className="space-y-6">
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center text-primary">
                <Banknote className="w-4 h-4 mr-2" /> Financial Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center pb-4 border-b border-primary/10">
                <span className="text-muted-foreground">Estimated Price</span>
                <span className="font-medium">{formatCurrency(booking.estimatedPrice)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="font-semibold text-foreground">Final Price</span>
                <span className="font-bold text-xl text-primary">
                  {booking.finalPrice ? formatCurrency(booking.finalPrice) : 'Pending'}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="relative pl-6 space-y-6 before:absolute before:inset-0 before:left-[11px] before:w-0.5 before:-translate-x-1/2 before:bg-border">
                {booking.timeline.map((event, idx) => (
                  <div key={idx} className="relative z-10">
                    <span className={cn(
                      "absolute -left-6 w-3 h-3 rounded-full flex items-center justify-center translate-y-1.5",
                      idx === booking.timeline.length - 1 ? "bg-primary shadow-[0_0_0_4px_hsl(var(--primary)/0.2)]" : "bg-muted-foreground border-2 border-background"
                    )} />
                    <div>
                      <p className="font-medium text-sm text-foreground">{event.description}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{formatDateTime(event.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </motion.div>
  );
}
