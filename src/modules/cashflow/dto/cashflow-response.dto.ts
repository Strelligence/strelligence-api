export interface CashflowSummaryDto {
  walletAddress: string;
  period: string;
  startDate: Date;
  endDate: Date;
  totalIncome: number;
  totalExpenses: number;
  netCashflow: number;
  transactionCount: number;
}

export interface CashflowTimelineEntryDto {
  date: string;
  income: number;
  expenses: number;
  net: number;
  transactionCount: number;
}

export interface CashflowTimelineDto {
  walletAddress: string;
  startDate: Date;
  endDate: Date;
  granularity: string;
  entries: CashflowTimelineEntryDto[];
}

export interface PeriodComparisonDto {
  walletAddress: string;
  currentPeriod: {
    startDate: Date;
    endDate: Date;
    totalIncome: number;
    totalExpenses: number;
    netCashflow: number;
  };
  previousPeriod: {
    startDate: Date;
    endDate: Date;
    totalIncome: number;
    totalExpenses: number;
    netCashflow: number;
  };
  changes: {
    incomeChange: number;
    expenseChange: number;
    netChange: number;
  };
}

export interface BreakdownEntryDto {
  category: string;
  amount: number;
  percentage: number;
  transactionCount: number;
}

export interface CashflowBreakdownDto {
  walletAddress: string;
  period: string;
  startDate: Date;
  endDate: Date;
  breakdown: BreakdownEntryDto[];
}
