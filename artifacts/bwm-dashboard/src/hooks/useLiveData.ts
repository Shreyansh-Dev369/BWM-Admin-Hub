import { useState, useEffect, useRef } from 'react';
import { kpiData } from '@/mock/dashboard';

export interface LiveKpi {
  totalRevenue: number;
  totalVendors: number;
  totalCustomers: number;
  todayBookings: number;
  pendingApprovals: number;
  activeVendors: number;
  walletBalance: number;
  monthlyCommission: number;
}

/** Returns live-updating KPI numbers that tick upward every few seconds */
export function useLiveData() {
  const [liveKpi, setLiveKpi] = useState<LiveKpi>({
    totalRevenue: kpiData.totalRevenue.value,
    totalVendors: kpiData.totalVendors.value,
    totalCustomers: kpiData.totalCustomers.value,
    todayBookings: kpiData.todayBookings.value,
    pendingApprovals: kpiData.pendingApprovals.value,
    activeVendors: kpiData.activeVendors.value,
    walletBalance: kpiData.walletBalance.value,
    monthlyCommission: kpiData.monthlyCommission.value,
  });

  // Track which fields just updated (for highlight flash)
  const [updatedFields, setUpdatedFields] = useState<Set<keyof LiveKpi>>(new Set());
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Track highlight-clear timeout so we can cancel it on unmount
  const highlightTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    // Tick every 3 seconds — simulate new orders arriving
    timerRef.current = setInterval(() => {
      const changed = new Set<keyof LiveKpi>();

      setLiveKpi((prev) => {
        const newRevenue = prev.totalRevenue + Math.floor(Math.random() * 3000 + 500);
        const newBookings = prev.todayBookings + Math.floor(Math.random() * 3 + 1);
        const newCustomers = prev.totalCustomers + Math.floor(Math.random() * 3 + 1);
        const newWallet = prev.walletBalance + Math.floor(Math.random() * 2000 + 200);
        const newCommission = prev.monthlyCommission + Math.floor(Math.random() * 500 + 50);

        // Occasionally add a new vendor/active vendor
        const addVendor = Math.random() > 0.7;
        const newVendors = addVendor ? prev.totalVendors + 1 : prev.totalVendors;
        const newActive = addVendor ? prev.activeVendors + 1 : prev.activeVendors;

        changed.add('totalRevenue');
        changed.add('todayBookings');
        changed.add('totalCustomers');
        changed.add('walletBalance');
        changed.add('monthlyCommission');
        if (addVendor) {
          changed.add('totalVendors');
          changed.add('activeVendors');
        }

        return {
          ...prev,
          totalRevenue: newRevenue,
          todayBookings: newBookings,
          totalCustomers: newCustomers,
          walletBalance: newWallet,
          monthlyCommission: newCommission,
          totalVendors: newVendors,
          activeVendors: newActive,
        };
      });

      setUpdatedFields(changed);
      // Clear the highlight after 600ms — track the timeout so we can cancel on unmount
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
      highlightTimerRef.current = setTimeout(() => setUpdatedFields(new Set()), 600);
    }, 3000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (highlightTimerRef.current) clearTimeout(highlightTimerRef.current);
    };
  }, []);

  return { liveKpi, updatedFields };
}
