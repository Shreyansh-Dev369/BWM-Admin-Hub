import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent as ReactMouseEvent,
} from 'react';

import { motion, type Variants } from 'framer-motion';

import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ShieldCheck,
  Truck,
  ReceiptText,
  ArrowRight,
} from 'lucide-react';
import { useLocation } from 'wouter';

import { PageHeader } from '@/components/shared';
import { KpiCards } from '@/features/dashboard/KpiCards';
import { RevenueChart } from '@/features/dashboard/RevenueChart';
import { BookingChart } from '@/features/dashboard/BookingChart';
import { OrderStatusPie } from '@/features/dashboard/OrderStatusPie';
import { RecentActivity } from '@/features/dashboard/RecentActivity';
import { TopVendors } from '@/features/dashboard/TopVendors';
import { StatusBadge } from '@/components/shared/StatusBadge';
import { LiveBadge } from '@/components/shared/LiveBadge';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';

import {
  recentTransactions,
  pendingApprovals,
} from '@/mock/dashboard';

import { formatCurrency } from '@/lib/formatters';
import { Button } from '@/components/ui/button';

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const sectionVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 20,
  },

  show: (index: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: index * 0.1,
      duration: 0.4,
      ease: [0.4, 0, 0.2, 1],
    },
  }),
};

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const WEEK_DAYS = [
  'Su',
  'Mo',
  'Tu',
  'We',
  'Th',
  'Fr',
  'Sa',
];

const getLocalDateValue = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const parseLocalDate = (dateValue: string): Date => {
  const [year, month, day] = dateValue
    .split('-')
    .map(Number);

  return new Date(year, month - 1, day);
};

const formatSelectedDate = (dateValue: string): string => {
  const date = parseLocalDate(dateValue);

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const isSameDate = (
  firstDate: Date,
  secondDate: Date,
): boolean => {
  return (
    firstDate.getFullYear() === secondDate.getFullYear() &&
    firstDate.getMonth() === secondDate.getMonth() &&
    firstDate.getDate() === secondDate.getDate()
  );
};

const normalizeDate = (date: Date): Date => {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
};

type DashboardCalendarProps = {
  selectedDate: string;
  onDateChange: (date: string) => void;
};

function DashboardCalendar({
  selectedDate,
  onDateChange,
}: DashboardCalendarProps) {
  const today = new Date();
  const selectedDateObject = parseLocalDate(selectedDate);

  const [isOpen, setIsOpen] = useState(false);

  const [visibleMonth, setVisibleMonth] = useState(
    selectedDateObject.getMonth(),
  );

  const [visibleYear, setVisibleYear] = useState(
    selectedDateObject.getFullYear(),
  );

  const calendarRef = useRef<HTMLDivElement>(null);

  const availableYears = useMemo(() => {
    const currentYear = today.getFullYear();

    return Array.from(
      { length: 16 },
      (_, index) => currentYear - 15 + index,
    );
  }, []);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth = new Date(
      visibleYear,
      visibleMonth,
      1,
    );

    const calendarStartDate = new Date(
      visibleYear,
      visibleMonth,
      1 - firstDayOfMonth.getDay(),
    );

    return Array.from({ length: 42 }, (_, index) => {
      return new Date(
        calendarStartDate.getFullYear(),
        calendarStartDate.getMonth(),
        calendarStartDate.getDate() + index,
      );
    });
  }, [visibleMonth, visibleYear]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsOpen(false);
      }
    };

    const handleEscapeKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener(
      'mousedown',
      handleClickOutside,
    );

    document.addEventListener(
      'keydown',
      handleEscapeKey,
    );

    return () => {
      document.removeEventListener(
        'mousedown',
        handleClickOutside,
      );

      document.removeEventListener(
        'keydown',
        handleEscapeKey,
      );
    };
  }, []);

  const handleToggleCalendar = () => {
    setIsOpen((previousValue) => !previousValue);
  };

  const handlePreviousMonth = () => {
    if (visibleMonth === 0) {
      setVisibleMonth(11);
      setVisibleYear((previousYear) => previousYear - 1);
      return;
    }

    setVisibleMonth(
      (previousMonth) => previousMonth - 1,
    );
  };

  const handleNextMonth = () => {
    const currentYear = today.getFullYear();
    const currentMonth = today.getMonth();

    const isCurrentMonth =
      visibleYear === currentYear &&
      visibleMonth === currentMonth;

    if (isCurrentMonth) {
      return;
    }

    if (visibleMonth === 11) {
      setVisibleMonth(0);
      setVisibleYear((previousYear) => previousYear + 1);
      return;
    }

    setVisibleMonth(
      (previousMonth) => previousMonth + 1,
    );
  };

  const handleMonthChange = (
    monthValue: string,
  ) => {
    const newMonth = Number(monthValue);

    if (
      visibleYear === today.getFullYear() &&
      newMonth > today.getMonth()
    ) {
      return;
    }

    setVisibleMonth(newMonth);
  };

  const handleYearChange = (
    yearValue: string,
  ) => {
    const newYear = Number(yearValue);

    setVisibleYear(newYear);

    if (
      newYear === today.getFullYear() &&
      visibleMonth > today.getMonth()
    ) {
      setVisibleMonth(today.getMonth());
    }
  };

  const handleDateSelect = (date: Date) => {
    const normalizedSelectedDate = normalizeDate(date);
    const normalizedToday = normalizeDate(today);

    if (normalizedSelectedDate > normalizedToday) {
      return;
    }

    onDateChange(getLocalDateValue(date));

    setVisibleMonth(date.getMonth());
    setVisibleYear(date.getFullYear());
    setIsOpen(false);
  };

  const handleTodayClick = () => {
    onDateChange(getLocalDateValue(today));

    setVisibleMonth(today.getMonth());
    setVisibleYear(today.getFullYear());
    setIsOpen(false);
  };

  const handlePopupClick = (
    event: ReactMouseEvent<HTMLDivElement>,
  ) => {
    event.stopPropagation();
  };

  const isNextMonthDisabled =
    visibleYear === today.getFullYear() &&
    visibleMonth === today.getMonth();

  return (
    <div
      ref={calendarRef}
      className="relative"
    >
<button
  type="button"
  onClick={handleToggleCalendar}
  aria-label="Open dashboard calendar"
  aria-expanded={isOpen}
  title={formatSelectedDate(selectedDate)}
  className="
    flex h-10 w-10 items-center justify-center
    rounded-full
    border border-[#5b4636]
    bg-[#2d211a]
    text-[#ead7bd]
    shadow-sm
    transition-all duration-200
    hover:scale-105
    hover:border-[#7a604d]
    hover:bg-[#3a2b22]
    hover:shadow-md
    focus-visible:outline-none
    focus-visible:ring-2
    focus-visible:ring-[#b99a75]
    focus-visible:ring-offset-2
    dark:border-[#cdbb9d]
    dark:bg-[#e7d8bf]
    dark:text-[#1d1712]
    dark:hover:border-[#b79e7e]
    dark:hover:bg-[#ddc9aa]
  "
>
  <CalendarDays className="h-4.5 w-4.5" />
</button>
      {isOpen && (
        <motion.div
          onClick={handlePopupClick}
          initial={{
            opacity: 0,
            y: -6,
            scale: 0.96,
          }}
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
          }}
          transition={{
            duration: 0.16,
            ease: 'easeOut',
          }}
          className="
            absolute right-0 z-50 mt-2
            w-[270px]
            rounded-[22px]
            border border-[#5a4638]
            bg-[#2d211a]
            p-3
            text-[#ead7bd]
            shadow-[0_22px_55px_-18px_rgba(0,0,0,0.65)]
            dark:border-[#c9b89c]
            dark:bg-[#e7d8bf]
            dark:text-[#1d1712]
          "
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handlePreviousMonth}
              aria-label="Previous month"
              className="
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-xl
                bg-white/10
                text-[#ead7bd]
                transition-colors
                hover:bg-white/20
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#b99a75]
                dark:bg-black/10
                dark:text-black
                dark:hover:bg-black/20
              "
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5">
              <div className="relative min-w-0 flex-1">
                <select
                  value={visibleMonth}
                  onChange={(event) =>
                    handleMonthChange(event.target.value)
                  }
                  aria-label="Select month"
                  className="
                    h-8 w-full
                    cursor-pointer
                    appearance-none
                    rounded-xl
                    border border-white/10
                    bg-white/10
                    px-2 pr-6
                    text-xs font-semibold
                    text-[#ead7bd]
                    outline-none
                    transition-colors
                    hover:bg-white/15
                    focus:border-[#b99a75]
                    dark:border-black/10
                    dark:bg-black/10
                    dark:text-black
                    dark:hover:bg-black/15
                  "
                >
                  {MONTHS.map((month, index) => (
                    <option
                      key={month}
                      value={index}
                      disabled={
                        visibleYear ===
                          today.getFullYear() &&
                        index > today.getMonth()
                      }
                      className="bg-[#2d211a] text-[#ead7bd] dark:bg-[#e7d8bf] dark:text-black"
                    >
                      {month}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  className="
                    pointer-events-none
                    absolute right-1.5 top-1/2
                    h-3 w-3
                    -translate-y-1/2
                  "
                />
              </div>

              <div className="relative w-[78px] shrink-0">
                <select
                  value={visibleYear}
                  onChange={(event) =>
                    handleYearChange(event.target.value)
                  }
                  aria-label="Select year"
                  className="
                    h-8 w-full
                    cursor-pointer
                    appearance-none
                    rounded-xl
                    border border-white/10
                    bg-white/10
                    px-2 pr-6
                    text-xs font-semibold
                    text-[#ead7bd]
                    outline-none
                    transition-colors
                    hover:bg-white/15
                    focus:border-[#b99a75]
                    dark:border-black/10
                    dark:bg-black/10
                    dark:text-black
                    dark:hover:bg-black/15
                  "
                >
                  {availableYears.map((year) => (
                    <option
                      key={year}
                      value={year}
                      className="bg-[#2d211a] text-[#ead7bd] dark:bg-[#e7d8bf] dark:text-black"
                    >
                      {year}
                    </option>
                  ))}
                </select>

                <ChevronDown
                  className="
                    pointer-events-none
                    absolute right-1.5 top-1/2
                    h-3 w-3
                    -translate-y-1/2
                  "
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              disabled={isNextMonthDisabled}
              aria-label="Next month"
              className="
                flex h-8 w-8 shrink-0
                items-center justify-center
                rounded-xl
                bg-white/10
                text-[#ead7bd]
                transition-colors
                hover:bg-white/20
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#b99a75]
                disabled:cursor-not-allowed
                disabled:opacity-30
                dark:bg-black/10
                dark:text-black
                dark:hover:bg-black/20
              "
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {WEEK_DAYS.map((day) => (
              <div
                key={day}
                className="
                  flex h-7 items-center justify-center
                  text-[9px] font-bold
                  uppercase tracking-wide
                  text-[#bda78b]
                  dark:text-[#6a5542]
                "
              >
                {day}
              </div>
            ))}

            {calendarDays.map((date) => {
              const dateKey = getLocalDateValue(date);

              const isCurrentMonth =
                date.getMonth() === visibleMonth;

              const isSelected = isSameDate(
                date,
                selectedDateObject,
              );

              const isToday = isSameDate(
                date,
                today,
              );

              const isFutureDate =
                normalizeDate(date) >
                normalizeDate(today);

              return (
                <button
                  key={dateKey}
                  type="button"
                  disabled={isFutureDate}
                  onClick={() =>
                    handleDateSelect(date)
                  }
                  aria-label={`Select ${date.toLocaleDateString(
                    'en-IN',
                    {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric',
                    },
                  )}`}
                  className={`
                    relative
                    flex h-8 w-8
                    items-center justify-center
                    rounded-[10px]
                    text-xs font-semibold
                    transition-all duration-150
                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[#b99a75]

                    ${
                      !isCurrentMonth
                        ? 'text-[#6f5c4a] dark:text-[#a18c70]'
                        : 'text-[#ead7bd] dark:text-black'
                    }

                    ${
                      !isSelected &&
                      !isFutureDate
                        ? 'hover:bg-white/15 dark:hover:bg-black/10'
                        : ''
                    }

                    ${
                      isSelected
                        ? 'bg-primary text-white shadow-md dark:bg-primary dark:text-white'
                        : ''
                    }

                    ${
                      isFutureDate
                        ? 'cursor-not-allowed opacity-20'
                        : ''
                    }
                  `}
                >
                  {date.getDate()}

                  {isToday && !isSelected && (
                    <span
                      className="
                        absolute bottom-0.5
                        h-1 w-1
                        rounded-full
                        bg-[#d7b98e]
                        dark:bg-[#3a2b22]
                      "
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div
            className="
              mt-3 flex items-center
              justify-between
              border-t border-white/10
              pt-3
              dark:border-black/10
            "
          >
            <span
              className="
                text-[10px] font-medium
                text-[#bda78b]
                dark:text-[#6a5542]
              "
            >
              {formatSelectedDate(selectedDate)}
            </span>

            <button
              type="button"
              onClick={handleTodayClick}
              className="
                rounded-lg
                bg-white/10
                px-2.5 py-1.5
                text-[10px] font-semibold
                text-[#ead7bd]
                transition-colors
                hover:bg-white/20
                focus-visible:outline-none
                focus-visible:ring-2
                focus-visible:ring-[#b99a75]
                dark:bg-black/10
                dark:text-black
                dark:hover:bg-black/20
              "
            >
              Today
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}

export function Dashboard() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const today = getLocalDateValue(new Date());

  const [selectedDate, setSelectedDate] =
    useState<string>(today);

  const [approvals, setApprovals] = useState(pendingApprovals);
  const [reviewingVendor, setReviewingVendor] = useState<typeof pendingApprovals[0] | null>(null);

  const handleDownloadReport = (format: 'PDF' | 'CSV') => {
    toast({
      title: "Generating Report",
      description: `Downloading dashboard report in ${format} format for ${formatSelectedDate(selectedDate)}...`,
    });
  };

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: 10,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.3,
      }}
      className="space-y-6"
    >
      <PageHeader
        title="Dashboard"
        description={`Showing data for: ${formatSelectedDate(
          selectedDate,
        )}`}
        actions={
          <div className="flex items-center gap-2 sm:gap-3">
            <LiveBadge />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="outline"
                  className="hidden sm:inline-flex items-center"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download Report
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuItem onClick={() => handleDownloadReport('PDF')}>
                  <Download className="mr-2 h-4 w-4 text-rose-500" />
                  Download PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleDownloadReport('CSV')}>
                  <Download className="mr-2 h-4 w-4 text-emerald-500" />
                  Download CSV
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <DashboardCalendar
              selectedDate={selectedDate}
              onDateChange={setSelectedDate}
            />
          </div>
        }
      />

      <motion.div
        custom={0}
        variants={sectionVariants}
        initial="hidden"
        animate="show"
      >
        <KpiCards />
      </motion.div>

      <motion.div custom={0.5} variants={sectionVariants} initial="hidden" animate="show" className="rounded-2xl border border-primary/15 bg-gradient-to-br from-primary/[0.07] via-card to-card p-5 shadow-sm">
        <div className="mb-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-start"><div><p className="text-xs font-bold uppercase tracking-wider text-primary">Operations control centre</p><h2 className="mt-1 text-lg font-bold text-foreground">Keep compliance, pickups and settlements moving</h2><p className="mt-1 text-sm text-muted-foreground">A focused queue for the B2B traceability and B2C handover controls that drive BWM operations.</p></div><Button variant="outline" size="sm" onClick={() => setLocation('/vendors')}>Open vendor workspace <ArrowRight className="ml-2 h-3.5 w-3.5" /></Button></div>
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          <button type="button" onClick={() => setLocation('/approvals')} className="group rounded-xl border border-border bg-card/80 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"><div className="mb-3 flex items-center justify-between"><div className="rounded-lg bg-indigo-500/10 p-2 text-indigo-600"><ShieldCheck className="h-5 w-5" /></div><span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold text-amber-700">{pendingApprovals.length} pending</span></div><p className="font-semibold">B2B compliance review</p><p className="mt-1 text-xs text-muted-foreground">Check registrations, documents and operational eligibility before activation.</p></button>
          <button type="button" onClick={() => setLocation('/bookings')} className="group rounded-xl border border-border bg-card/80 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"><div className="mb-3 flex items-center justify-between"><div className="rounded-lg bg-amber-500/10 p-2 text-amber-600"><Truck className="h-5 w-5" /></div><span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">Live dispatch</span></div><p className="font-semibold">B2C pickup command</p><p className="mt-1 text-xs text-muted-foreground">Monitor assignment, OTP handover, QC, weight proof and final customer payout.</p></button>
          <button type="button" onClick={() => setLocation('/transactions')} className="group rounded-xl border border-border bg-card/80 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-sm"><div className="mb-3 flex items-center justify-between"><div className="rounded-lg bg-emerald-500/10 p-2 text-emerald-600"><ReceiptText className="h-5 w-5" /></div><span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700">Traceable</span></div><p className="font-semibold">Settlement & invoice trail</p><p className="mt-1 text-xs text-muted-foreground">Review vendor wallet movement, commission, invoices and exceptional payments.</p></button>
        </div>
      </motion.div>

      <motion.div
        custom={1}
        variants={sectionVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-6 lg:grid-cols-2"
      >
        <Card className="rounded-2xl border-border/70 bg-card/90 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 hover:border-emerald-500/30 overflow-hidden">
          <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500 shadow-emerald-500/50 shadow-sm" />
              Revenue Overview
            </CardTitle>
          </CardHeader>

          <CardContent className="pt-6">
            <RevenueChart />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/70 bg-card/90 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 hover:border-blue-500/30 overflow-hidden">
          <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-500 shadow-blue-500/50 shadow-sm" />
              Bookings Volume
            </CardTitle>
          </CardHeader>

          <CardContent className="pt-6">
            <BookingChart />
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        custom={2}
        variants={sectionVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <Card className="lg:col-span-1 rounded-2xl border-border/70 bg-card/90 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 hover:border-purple-500/30 overflow-hidden">
          <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-purple-500 shadow-purple-500/50 shadow-sm" />
              Order Status Distribution
            </CardTitle>
          </CardHeader>

          <CardContent className="pt-6">
            <OrderStatusPie />
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 rounded-2xl border-border/70 bg-card/90 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 hover:border-amber-500/30 overflow-hidden">
          <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-amber-500 shadow-amber-500/50 shadow-sm" />
              Recent Platform Activity
            </CardTitle>
          </CardHeader>

          <CardContent className="pt-4 px-4">
            <RecentActivity />
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 rounded-2xl border-border/70 bg-card/90 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 hover:border-rose-500/30 overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/40 bg-muted/20 pb-4">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-500 shadow-rose-500/50 shadow-sm" />
              Pending Approvals
            </CardTitle>

            <StatusBadge
              status="pending"
              className="border-amber-500/30 bg-amber-500/15 text-amber-700 dark:text-amber-400 font-bold"
            />
          </CardHeader>

          <CardContent className="space-y-3 pt-4 px-4">
            {approvals.map(
              (vendor, index) => (
                <motion.div
                  key={vendor.id}
                  initial={{
                    opacity: 0,
                    x: -12,
                  }}
                  animate={{
                    opacity: 1,
                    x: 0,
                  }}
                  transition={{
                    delay: 0.3 + index * 0.08,
                  }}
                  className="flex items-center justify-between rounded-xl border border-rose-500/20 bg-rose-500/5 p-3 transition-all hover:bg-rose-500/10 hover:border-rose-500/40"
                >
                  <div>
                    <p className="text-sm font-bold text-foreground">
                      {vendor.name}
                    </p>

                    <p className="text-xs font-medium text-muted-foreground">
                      {vendor.type} •{' '}
                      {vendor.location}
                    </p>
                  </div>

                  <Button
                    type="button"
                    size="sm"
                    className="bg-rose-500 hover:bg-rose-600 text-white font-bold rounded-xl shadow-xs"
                    onClick={() => setReviewingVendor(vendor)}
                  >
                    Review
                  </Button>
                </motion.div>
              ),
            )}
            {approvals.length === 0 && (
              <div className="py-6 text-center text-sm font-semibold text-muted-foreground">
                No pending approvals.
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      <motion.div
        custom={3}
        variants={sectionVariants}
        initial="hidden"
        animate="show"
        className="grid grid-cols-1 gap-6 lg:grid-cols-3"
      >
        <Card className="lg:col-span-2 rounded-2xl border-border/70 bg-card/90 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 hover:border-teal-500/30 overflow-hidden">
          <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-teal-500 shadow-teal-500/50 shadow-sm" />
              Top Vendors Leaderboard
            </CardTitle>
          </CardHeader>

          <CardContent className="p-0">
            <TopVendors />
          </CardContent>
        </Card>

        <Card className="lg:col-span-1 rounded-2xl border-border/70 bg-card/90 backdrop-blur-md shadow-xs hover:shadow-md transition-all duration-300 hover:border-indigo-500/30 overflow-hidden">
          <CardHeader className="border-b border-border/40 bg-muted/20 pb-4">
            <CardTitle className="text-base font-bold flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-indigo-500 shadow-indigo-500/50 shadow-sm" />
              Recent Transactions
            </CardTitle>
          </CardHeader>

          <CardContent className="px-0">
            <div className="divide-y divide-border">
              {recentTransactions.map(
                (transaction, index) => (
                  <motion.div
                    key={transaction.id}
                    initial={{
                      opacity: 0,
                      x: 12,
                    }}
                    animate={{
                      opacity: 1,
                      x: 0,
                    }}
                    transition={{
                      delay: 0.4 + index * 0.07,
                    }}
                    className="flex items-center justify-between px-6 py-3 transition-colors hover:bg-muted/30"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {transaction.vendor}
                      </p>

                      <p className="text-xs text-muted-foreground">
                        {transaction.id}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold">
                        {formatCurrency(
                          transaction.amount,
                        )}
                      </p>

                      <StatusBadge
                        status={
                          transaction.status as any
                        }
                      />
                    </div>
                  </motion.div>
                ),
              )}
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {reviewingVendor && (
        <Dialog open={!!reviewingVendor} onOpenChange={(open) => !open && setReviewingVendor(null)}>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <DialogTitle className="text-lg font-semibold">Review Registration</DialogTitle>
            </DialogHeader>

            <div className="py-4 space-y-4">
              <div className="rounded-lg border p-4 bg-muted/20 space-y-2">
                <div className="flex justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Vendor Name</span>
                  <span className="text-sm font-medium text-foreground">{reviewingVendor.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Business Type</span>
                  <span className="text-sm font-medium text-foreground">{reviewingVendor.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Location</span>
                  <span className="text-sm font-medium text-foreground">{reviewingVendor.location}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Submitted On</span>
                  <span className="text-sm font-medium text-foreground">{reviewingVendor.date}</span>
                </div>
              </div>

              <div className="space-y-2">
                <h4 className="text-sm font-medium text-foreground">Operational Check</h4>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Does this vendor satisfy the platform criteria for active operations, quality control, and safety guidelines?
                </p>
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="destructive"
                onClick={() => {
                  setApprovals((curr) => curr.filter((v) => v.id !== reviewingVendor.id));
                  toast({
                    title: "Registration Rejected",
                    description: `${reviewingVendor.name} has been rejected.`,
                    variant: "destructive",
                  });
                  setReviewingVendor(null);
                }}
              >
                Reject (He won't work)
              </Button>
              
              <Button
                type="button"
                className="bg-emerald-600 hover:bg-emerald-700 text-white"
                onClick={() => {
                  setApprovals((curr) => curr.filter((v) => v.id !== reviewingVendor.id));
                  toast({
                    title: "Registration Approved",
                    description: `${reviewingVendor.name} has been successfully approved to work.`,
                  });
                  setReviewingVendor(null);
                }}
              >
                Approve (He will work)
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </motion.div>
  );
}
