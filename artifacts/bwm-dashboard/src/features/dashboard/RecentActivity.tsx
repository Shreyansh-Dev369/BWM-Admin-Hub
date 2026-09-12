import { recentActivity } from '@/mock/dashboard';
import { CheckCircle2, Package, CreditCard, UserPlus, Wallet } from 'lucide-react';
import { motion } from 'framer-motion';

export function RecentActivity() {
  const getIconBadge = (type: string) => {
    switch (type) {
      case 'vendor_approved':
        return {
          icon: <CheckCircle2 className="w-4 h-4 text-emerald-500" />,
          bg: 'bg-emerald-500/15 border-emerald-500/30',
        };
      case 'large_booking':
        return {
          icon: <Package className="w-4 h-4 text-blue-500" />,
          bg: 'bg-blue-500/15 border-blue-500/30',
        };
      case 'payout_processed':
        return {
          icon: <CreditCard className="w-4 h-4 text-purple-500" />,
          bg: 'bg-purple-500/15 border-purple-500/30',
        };
      case 'new_customer':
        return {
          icon: <UserPlus className="w-4 h-4 text-amber-500" />,
          bg: 'bg-amber-500/15 border-amber-500/30',
        };
      case 'wallet_recharge':
        return {
          icon: <Wallet className="w-4 h-4 text-cyan-500" />,
          bg: 'bg-cyan-500/15 border-cyan-500/30',
        };
      default:
        return {
          icon: <CheckCircle2 className="w-4 h-4 text-primary" />,
          bg: 'bg-primary/15 border-primary/30',
        };
    }
  };

  return (
    <div className="space-y-3">
      {recentActivity.map((activity, index) => {
        const badge = getIconBadge(activity.type);
        return (
          <motion.div
            key={activity.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.08 }}
            className="flex items-center gap-3.5 p-3 rounded-xl border border-border/40 bg-card/60 hover:bg-card hover:border-border hover:shadow-xs transition-all duration-200"
          >
            <div className={`p-2.5 rounded-xl border shrink-0 shadow-2xs ${badge.bg}`}>
              {badge.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-foreground truncate">{activity.title}</p>
              <p className="text-xs text-muted-foreground truncate">{activity.description}</p>
            </div>
            <span className="text-[10px] font-semibold text-muted-foreground/80 bg-muted/60 px-2 py-0.5 rounded-full shrink-0">
              {activity.time}
            </span>
          </motion.div>
        );
      })}
    </div>
  );
}
