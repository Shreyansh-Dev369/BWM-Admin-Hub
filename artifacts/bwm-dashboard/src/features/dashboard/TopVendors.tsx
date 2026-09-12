import { topVendors } from '@/mock/dashboard';
import { AvatarWithFallback } from '@/components/shared/AvatarWithFallback';
import { formatCurrency } from '@/lib/formatters';
import { Star, Trophy } from 'lucide-react';

const RANK_BADGES = [
  { bg: 'bg-amber-500/20 text-amber-600 dark:text-amber-400 border-amber-500/40', label: '#1' },
  { bg: 'bg-slate-400/20 text-slate-600 dark:text-slate-300 border-slate-400/40', label: '#2' },
  { bg: 'bg-amber-700/20 text-amber-800 dark:text-amber-300 border-amber-700/40', label: '#3' },
];

export function TopVendors() {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead className="bg-muted/40 text-muted-foreground uppercase text-[10px] font-extrabold tracking-wider border-b border-border/50">
          <tr>
            <th className="px-4 py-3 font-bold rounded-tl-xl">Rank & Vendor</th>
            <th className="px-4 py-3 font-bold">Orders</th>
            <th className="px-4 py-3 font-bold">Revenue</th>
            <th className="px-4 py-3 font-bold rounded-tr-xl">Rating</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border/40">
          {topVendors.map((vendor, index) => {
            const rankStyle = RANK_BADGES[index] || { bg: 'bg-muted text-muted-foreground border-border', label: `#${index + 1}` };
            return (
              <tr key={vendor.id} className="hover:bg-muted/40 transition-colors group">
                <td className="px-4 py-3.5 flex items-center gap-3">
                  <span className={`px-2 py-0.5 rounded-lg text-xs font-black border ${rankStyle.bg}`}>
                    {rankStyle.label}
                  </span>
                  <AvatarWithFallback
                    name={vendor.name}
                    className="w-8 h-8 shadow-2xs"
                  />
                  <span className="font-bold text-foreground group-hover:text-primary transition-colors">{vendor.name}</span>
                </td>
                <td className="px-4 py-3.5 text-muted-foreground font-semibold">{vendor.orders}</td>
                <td className="px-4 py-3.5 font-bold text-emerald-600 dark:text-emerald-400">{formatCurrency(vendor.revenue)}</td>
                <td className="px-4 py-3.5">
                  <div className="inline-flex items-center gap-1 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    <span className="text-xs font-bold text-amber-700 dark:text-amber-400">{vendor.rating}</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
