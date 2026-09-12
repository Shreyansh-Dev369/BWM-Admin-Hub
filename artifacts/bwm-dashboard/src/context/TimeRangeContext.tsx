import React, { createContext, useContext, useState } from 'react';

export type TimeRangeOption = '1D' | '7D' | '30D' | '90D' | '180D' | '360D';

export const TIME_RANGE_OPTIONS: TimeRangeOption[] = ['1D', '7D', '30D', '90D', '180D', '360D'];

export const TIME_RANGE_LABELS: Record<TimeRangeOption, string> = {
  '1D': '1 Day (24 Hours)',
  '7D': '7 Days (1 Week)',
  '30D': '30 Days (1 Month)',
  '90D': '90 Days (1 Quarter)',
  '180D': '180 Days (6 Months)',
  '360D': '360 Days (1 Year)',
};

interface TimeRangeContextType {
  timeRange: TimeRangeOption;
  setTimeRange: (range: TimeRangeOption) => void;
  getMultiplier: () => number;
}

const TimeRangeContext = createContext<TimeRangeContextType | undefined>(undefined);

export const TimeRangeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [timeRange, setTimeRange] = useState<TimeRangeOption>('30D');

  const getMultiplier = (): number => {
    switch (timeRange) {
      case '1D':
        return 0.033; // ~1 day out of 30
      case '7D':
        return 0.233; // 7 days out of 30
      case '30D':
        return 1.0; // 1 month
      case '90D':
        return 3.0; // 3 months
      case '180D':
        return 6.0; // 6 months
      case '360D':
        return 12.0; // 12 months
      default:
        return 1.0;
    }
  };

  return (
    <TimeRangeContext.Provider value={{ timeRange, setTimeRange, getMultiplier }}>
      {children}
    </TimeRangeContext.Provider>
  );
};

export const useTimeRange = (): TimeRangeContextType => {
  const context = useContext(TimeRangeContext);
  if (!context) {
    throw new Error('useTimeRange must be used within a TimeRangeProvider');
  }
  return context;
};
