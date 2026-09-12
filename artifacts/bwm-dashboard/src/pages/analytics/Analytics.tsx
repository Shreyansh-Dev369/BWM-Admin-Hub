import {
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';

import { motion } from 'framer-motion';
import { PageHeader, TimeRangeSelector } from '@/components/shared';
import { useTimeRange } from '@/context/TimeRangeContext';

import {
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

import { vendorGrowthData } from '@/mock/dashboard';
import { AiInsights } from '@/components/shared/AiInsights';

import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

import { Button } from '@/components/ui/button';

const materialData = [
  { name: 'Electronics', value: 35 },
  { name: 'Metal', value: 25 },
  { name: 'Plastic', value: 20 },
  { name: 'Paper', value: 15 },
  { name: 'Mixed', value: 5 },
];

const COLORS = [
  '#10b981',
  '#3b82f6',
  '#f59e0b',
  '#8b5cf6',
  '#ef4444',
];

const locationData = [
  {
    city: 'Mumbai',
    bookings: 12450,
    revenue: '₹4.2M',
    vendors: 145,
  },
  {
    city: 'Delhi',
    bookings: 9800,
    revenue: '₹3.1M',
    vendors: 112,
  },
  {
    city: 'Bangalore',
    bookings: 8200,
    revenue: '₹2.8M',
    vendors: 95,
  },
  {
    city: 'Pune',
    bookings: 5400,
    revenue: '₹1.5M',
    vendors: 68,
  },
  {
    city: 'Chennai',
    bookings: 4100,
    revenue: '₹1.2M',
    vendors: 52,
  },
];

const mockInsights = [
  {
    id: '1',
    text: 'Vendor registration in Mumbai is up 15% this week. Consider adjusting local commission rates to capture more market share.',
    severity: 'info' as const,
    category: 'Market Trend',
    confidence: 90,
    timestamp: '1 day ago'
  },
  {
    id: '2',
    text: 'Unusually high number of pending transactions detected over the last 48 hours. Please review payout queued status.',
    severity: 'warning' as const,
    category: 'Alert',
    confidence: 95,
    timestamp: '2 days ago'
  },
  {
    id: '3',
    text: 'Paper recycling volume is expected to rise next month based on historical seasonal data.',
    severity: 'info' as const,
    category: 'Forecast',
    confidence: 85,
    timestamp: '3 days ago'
  },
];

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

  const month = String(
    date.getMonth() + 1,
  ).padStart(2, '0');

  const day = String(
    date.getDate(),
  ).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const parseLocalDate = (
  dateValue: string,
): Date => {
  const [year, month, day] = dateValue
    .split('-')
    .map(Number);

  return new Date(
    year,
    month - 1,
    day,
  );
};

const formatSelectedDate = (
  dateValue: string,
): string => {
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
    firstDate.getFullYear() ===
      secondDate.getFullYear() &&
    firstDate.getMonth() ===
      secondDate.getMonth() &&
    firstDate.getDate() ===
      secondDate.getDate()
  );
};

const normalizeDate = (
  date: Date,
): Date => {
  return new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );
};

type AnalyticsCalendarProps = {
  selectedDate: string;
  onDateChange: (date: string) => void;
};

function AnalyticsCalendar({
  selectedDate,
  onDateChange,
}: AnalyticsCalendarProps) {
  const today = new Date();

  const selectedDateObject =
    parseLocalDate(selectedDate);

  const [isOpen, setIsOpen] =
    useState(false);

  const [
    visibleMonth,
    setVisibleMonth,
  ] = useState(
    selectedDateObject.getMonth(),
  );

  const [
    visibleYear,
    setVisibleYear,
  ] = useState(
    selectedDateObject.getFullYear(),
  );

  const calendarRef =
    useRef<HTMLDivElement>(null);

  const availableYears = useMemo(() => {
    const currentYear =
      today.getFullYear();

    return Array.from(
      { length: 16 },
      (_, index) =>
        currentYear - 15 + index,
    );
  }, []);

  const calendarDays = useMemo(() => {
    const firstDayOfMonth =
      new Date(
        visibleYear,
        visibleMonth,
        1,
      );

    const calendarStartDate =
      new Date(
        visibleYear,
        visibleMonth,
        1 -
          firstDayOfMonth.getDay(),
      );

    return Array.from(
      { length: 42 },
      (_, index) => {
        return new Date(
          calendarStartDate.getFullYear(),
          calendarStartDate.getMonth(),
          calendarStartDate.getDate() +
            index,
        );
      },
    );
  }, [
    visibleMonth,
    visibleYear,
  ]);

  useEffect(() => {
    const handleClickOutside = (
      event: MouseEvent,
    ) => {
      if (
        calendarRef.current &&
        !calendarRef.current.contains(
          event.target as Node,
        )
      ) {
        setIsOpen(false);
      }
    };

    const handleEscapeKey = (
      event: KeyboardEvent,
    ) => {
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

  const handlePreviousMonth = () => {
    if (visibleMonth === 0) {
      setVisibleMonth(11);

      setVisibleYear(
        (previousYear) =>
          previousYear - 1,
      );

      return;
    }

    setVisibleMonth(
      (previousMonth) =>
        previousMonth - 1,
    );
  };

  const handleNextMonth = () => {
    const currentYear =
      today.getFullYear();

    const currentMonth =
      today.getMonth();

    const isCurrentMonth =
      visibleYear === currentYear &&
      visibleMonth === currentMonth;

    if (isCurrentMonth) {
      return;
    }

    if (visibleMonth === 11) {
      setVisibleMonth(0);

      setVisibleYear(
        (previousYear) =>
          previousYear + 1,
      );

      return;
    }

    setVisibleMonth(
      (previousMonth) =>
        previousMonth + 1,
    );
  };

  const handleMonthChange = (
    monthValue: string,
  ) => {
    const newMonth =
      Number(monthValue);

    if (
      visibleYear ===
        today.getFullYear() &&
      newMonth > today.getMonth()
    ) {
      return;
    }

    setVisibleMonth(newMonth);
  };

  const handleYearChange = (
    yearValue: string,
  ) => {
    const newYear =
      Number(yearValue);

    setVisibleYear(newYear);

    if (
      newYear ===
        today.getFullYear() &&
      visibleMonth >
        today.getMonth()
    ) {
      setVisibleMonth(
        today.getMonth(),
      );
    }
  };

  const handleDateSelect = (
    date: Date,
  ) => {
    const normalizedSelectedDate =
      normalizeDate(date);

    const normalizedToday =
      normalizeDate(today);

    if (
      normalizedSelectedDate >
      normalizedToday
    ) {
      return;
    }

    onDateChange(
      getLocalDateValue(date),
    );

    setVisibleMonth(
      date.getMonth(),
    );

    setVisibleYear(
      date.getFullYear(),
    );

    setIsOpen(false);
  };

  const handleTodayClick = () => {
    onDateChange(
      getLocalDateValue(today),
    );

    setVisibleMonth(
      today.getMonth(),
    );

    setVisibleYear(
      today.getFullYear(),
    );

    setIsOpen(false);
  };

  const isNextMonthDisabled =
    visibleYear ===
      today.getFullYear() &&
    visibleMonth ===
      today.getMonth();

  return (
    <div
      ref={calendarRef}
      className="relative z-[100] overflow-visible"
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        onClick={() =>
          setIsOpen(
            (previousValue) =>
              !previousValue,
          )
        }
        aria-label="Open analytics calendar"
        aria-expanded={isOpen}
        title={formatSelectedDate(
          selectedDate,
        )}
        className="
          h-8 w-8
          rounded-xl
          border border-[#5b4636]
          bg-[#2d211a]
          text-[#ead7bd]
          shadow-sm
          transition-all duration-200
          hover:scale-105
          hover:border-[#7a604d]
          hover:bg-[#3a2b22]
          hover:text-[#f5e6d0]
          hover:shadow-md
          focus-visible:ring-2
          focus-visible:ring-[#b99a75]
          dark:border-[#cdbb9d]
          dark:bg-[#e7d8bf]
          dark:text-[#1d1712]
          dark:hover:border-[#b79e7e]
          dark:hover:bg-[#ddc9aa]
          dark:hover:text-black
        "
      >
        <CalendarDays className="h-4 w-4" />
      </Button>

      {isOpen && (
        <motion.div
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
            absolute right-0 top-full
            z-[9999] mt-3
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
              onClick={
                handlePreviousMonth
              }
              aria-label="Previous month"
              className="
                flex h-8 w-8
                shrink-0 items-center
                justify-center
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
                    handleMonthChange(
                      event.target.value,
                    )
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
                  {MONTHS.map(
                    (month, index) => (
                      <option
                        key={month}
                        value={index}
                        disabled={
                          visibleYear ===
                            today.getFullYear() &&
                          index >
                            today.getMonth()
                        }
                        className="
                          bg-[#2d211a]
                          text-[#ead7bd]
                          dark:bg-[#e7d8bf]
                          dark:text-black
                        "
                      >
                        {month}
                      </option>
                    ),
                  )}
                </select>

                <ChevronDown
                  className="
                    pointer-events-none
                    absolute right-1.5
                    top-1/2 h-3 w-3
                    -translate-y-1/2
                  "
                />
              </div>

              <div className="relative w-[78px] shrink-0">
                <select
                  value={visibleYear}
                  onChange={(event) =>
                    handleYearChange(
                      event.target.value,
                    )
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
                  {availableYears.map(
                    (year) => (
                      <option
                        key={year}
                        value={year}
                        className="
                          bg-[#2d211a]
                          text-[#ead7bd]
                          dark:bg-[#e7d8bf]
                          dark:text-black
                        "
                      >
                        {year}
                      </option>
                    ),
                  )}
                </select>

                <ChevronDown
                  className="
                    pointer-events-none
                    absolute right-1.5
                    top-1/2 h-3 w-3
                    -translate-y-1/2
                  "
                />
              </div>
            </div>

            <button
              type="button"
              onClick={
                handleNextMonth
              }
              disabled={
                isNextMonthDisabled
              }
              aria-label="Next month"
              className="
                flex h-8 w-8
                shrink-0 items-center
                justify-center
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
            {WEEK_DAYS.map(
              (day) => (
                <div
                  key={day}
                  className="
                    flex h-7
                    items-center
                    justify-center
                    text-[9px]
                    font-bold uppercase
                    tracking-wide
                    text-[#bda78b]
                    dark:text-[#6a5542]
                  "
                >
                  {day}
                </div>
              ),
            )}

            {calendarDays.map(
              (date) => {
                const dateKey =
                  getLocalDateValue(
                    date,
                  );

                const isCurrentMonth =
                  date.getMonth() ===
                  visibleMonth;

                const isSelected =
                  isSameDate(
                    date,
                    selectedDateObject,
                  );

                const isToday =
                  isSameDate(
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
                    disabled={
                      isFutureDate
                    }
                    onClick={() =>
                      handleDateSelect(
                        date,
                      )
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
                      items-center
                      justify-center
                      rounded-[10px]
                      text-xs font-semibold
                      transition-all
                      duration-150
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

                    {isToday &&
                      !isSelected && (
                        <span
                          className="
                            absolute
                            bottom-0.5
                            h-1 w-1
                            rounded-full
                            bg-[#d7b98e]
                            dark:bg-[#3a2b22]
                          "
                        />
                      )}
                  </button>
                );
              },
            )}
          </div>

          <div
            className="
              mt-3 flex
              items-center
              justify-between
              border-t
              border-white/10
              pt-3
              dark:border-black/10
            "
          >
            <span
              className="
                text-[10px]
                font-medium
                text-[#bda78b]
                dark:text-[#6a5542]
              "
            >
              {formatSelectedDate(
                selectedDate,
              )}
            </span>

            <button
              type="button"
              onClick={
                handleTodayClick
              }
              className="
                rounded-lg
                bg-white/10
                px-2.5 py-1.5
                text-[10px]
                font-semibold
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

export function Analytics() {
  const [timeRange, setTimeRange] =
    useState('30d');

  const [selectedDate, setSelectedDate] =
    useState(
      getLocalDateValue(
        new Date(),
      ),
    );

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
      className="space-y-6 max-w-7xl mx-auto"
    >
      <div className="relative z-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4 overflow-visible">
        <PageHeader
          title="Analytics & Insights"
          description="Deep dive into platform data, powered by AI analysis."
        />

        <div className="relative flex items-center gap-3">
          <TimeRangeSelector id="analytics-time-selector" />
          <AnalyticsCalendar
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />
        </div>
      </div>

      {/* AI Insights Integration */}
      <AiInsights
        insights={mockInsights}
        title="AI Analysis Report"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold">
              Vendor Growth Trajectory
            </h3>
          </div>

          <div className="h-75">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <LineChart
                data={
                  vendorGrowthData
                }
                margin={{
                  top: 5,
                  right: 20,
                  left: -20,
                  bottom: 5,
                }}
              >
                <defs>
                  <linearGradient
                    id="colorTotal"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop
                      offset="5%"
                      stopColor="#3b82f6"
                      stopOpacity={
                        0.3
                      }
                    />

                    <stop
                      offset="95%"
                      stopColor="#3b82f6"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="hsl(var(--border))"
                />

                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 12,
                    fill: 'hsl(var(--muted-foreground))',
                  }}
                  dy={10}
                />

                <YAxis
                  yAxisId="left"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 12,
                    fill: 'hsl(var(--muted-foreground))',
                  }}
                />

                <YAxis
                  yAxisId="right"
                  orientation="right"
                  axisLine={false}
                  tickLine={false}
                  tick={{
                    fontSize: 12,
                    fill: 'hsl(var(--muted-foreground))',
                  }}
                />

                <Tooltip
                  contentStyle={{
                    backgroundColor:
                      'hsl(var(--card))',
                    borderRadius:
                      '12px',
                    border:
                      '1px solid hsl(var(--border))',
                    boxShadow:
                      '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                  itemStyle={{
                    color:
                      'hsl(var(--foreground))',
                  }}
                />

                <Legend
                  verticalAlign="top"
                  height={36}
                  wrapperStyle={{
                    fontSize:
                      '13px',
                    paddingTop:
                      '10px',
                  }}
                  iconType="circle"
                />

                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="total"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 6,
                  }}
                  name="Total Vendors"
                />

                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="new"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    strokeWidth: 2,
                  }}
                  activeDot={{
                    r: 6,
                  }}
                  name="New Vendors"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-base font-semibold">
              Material Distribution by Volume
            </h3>
          </div>

          <div className="h-75">
            <ResponsiveContainer
              width="100%"
              height="100%"
            >
              <PieChart>
                <Pie
                  data={
                    materialData
                  }
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {materialData.map(
                    (
                      entry,
                      index,
                    ) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={
                          COLORS[
                            index %
                              COLORS.length
                          ]
                        }
                      />
                    ),
                  )}
                </Pie>

                <Tooltip
                  contentStyle={{
                    backgroundColor:
                      'hsl(var(--card))',
                    borderRadius:
                      '12px',
                    border:
                      '1px solid hsl(var(--border))',
                  }}
                  itemStyle={{
                    color:
                      'hsl(var(--foreground))',
                  }}
                  formatter={(
                    value,
                  ) => [
                    `${value}%`,
                    'Volume Share',
                  ]}
                />

                <Legend
                  verticalAlign="middle"
                  align="right"
                  layout="vertical"
                  wrapperStyle={{
                    fontSize:
                      '13px',
                    paddingLeft:
                      '20px',
                  }}
                  iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card border border-border rounded-xl shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow">
          <div className="p-5 border-b border-border bg-muted/20">
            <h3 className="text-base font-semibold">
              Top Performing
              Regions
            </h3>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-sm text-left h-full">
              <thead className="bg-muted/50 text-muted-foreground uppercase text-xs tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-semibold">
                    City Region
                  </th>

                  <th className="px-6 py-4 font-semibold text-right">
                    Bookings
                  </th>

                  <th className="px-6 py-4 font-semibold text-right">
                    Revenue
                  </th>

                  <th className="px-6 py-4 font-semibold text-right">
                    Active Vendors
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-border">
                {locationData.map(
                  (loc, idx) => (
                    <tr
                      key={idx}
                      className="hover:bg-muted/30 transition-colors group"
                    >
                      <td className="px-6 py-4 font-medium text-foreground">
                        {loc.city}
                      </td>

                      <td className="px-6 py-4 text-muted-foreground text-right">
                        {loc.bookings.toLocaleString()}
                      </td>

                      <td className="px-6 py-4 font-semibold text-emerald-600 dark:text-emerald-400 text-right">
                        {loc.revenue}
                      </td>

                      <td className="px-6 py-4 text-muted-foreground text-right">
                        <span className="bg-muted px-2.5 py-1 rounded-full text-xs group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                          {
                            loc.vendors
                          }
                        </span>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-card border border-border rounded-xl p-5 shadow-sm flex flex-col hover:shadow-md transition-shadow">
          <h3 className="text-base font-semibold mb-2">
            Booking Activity
            Heatmap
          </h3>

          <p className="text-xs text-muted-foreground mb-6">
            Peak hours for pickup
            requests over the
            week.
          </p>

          <div className="flex-1 flex flex-col justify-center">
            <div className="grid grid-cols-7 gap-1.5 w-full max-w-[280px] mx-auto">
              <div className="text-[11px] font-medium text-center text-muted-foreground mb-2">
                M
              </div>

              <div className="text-[11px] font-medium text-center text-muted-foreground mb-2">
                T
              </div>

              <div className="text-[11px] font-medium text-center text-muted-foreground mb-2">
                W
              </div>

              <div className="text-[11px] font-medium text-center text-muted-foreground mb-2">
                T
              </div>

              <div className="text-[11px] font-medium text-center text-muted-foreground mb-2">
                F
              </div>

              <div className="text-[11px] font-medium text-center text-muted-foreground mb-2">
                S
              </div>

              <div className="text-[11px] font-medium text-center text-muted-foreground mb-2">
                S
              </div>

              {/* Generate 5 rows of 7 columns with smooth rounded squares */}
              {Array.from({
                length: 35,
              }).map((_, i) => {
                const intensity =
                  Math.random();

                return (
                  <div
                    key={i}
                    className="aspect-square rounded-md transition-all hover:scale-110 cursor-crosshair hover:ring-2 hover:ring-primary/40 ring-offset-1 ring-offset-background"
                    style={{
                      backgroundColor: `hsla(var(--primary), ${
                        intensity *
                          0.9 +
                        0.1
                      })`,
                    }}
                    title={`Activity level: ${Math.round(
                      intensity *
                        100,
                    )}%`}
                  />
                );
              })}
            </div>

            <div className="flex justify-between items-center mt-8 text-xs font-medium text-muted-foreground max-w-[280px] mx-auto w-full px-2">
              <span>Low</span>

              <div className="flex gap-1.5">
                <div className="w-3.5 h-3.5 rounded-sm bg-primary/20" />

                <div className="w-3.5 h-3.5 rounded-sm bg-primary/40" />

                <div className="w-3.5 h-3.5 rounded-sm bg-primary/60" />

                <div className="w-3.5 h-3.5 rounded-sm bg-primary/80" />

                <div className="w-3.5 h-3.5 rounded-sm bg-primary" />
              </div>

              <span>High</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}