import { ApiProperty } from '@nestjs/swagger';

export class CashflowSummaryDto {
  @ApiProperty({ description: 'Wallet address' })
  walletAddress!: string;

  @ApiProperty({ description: 'Time period', example: 'month' })
  period!: string;

  @ApiProperty({ description: 'Summary start date' })
  startDate!: Date;

  @ApiProperty({ description: 'Summary end date' })
  endDate!: Date;

  @ApiProperty({ description: 'Total income amount' })
  totalIncome!: number;

  @ApiProperty({ description: 'Total expense amount' })
  totalExpenses!: number;

  @ApiProperty({ description: 'Net cashflow (income - expenses)' })
  netCashflow!: number;

  @ApiProperty({ description: 'Total transaction count' })
  transactionCount!: number;
}

export class CashflowTimelineEntryDto {
  @ApiProperty({ description: 'Date', example: '2024-01-15' })
  date!: string;

  @ApiProperty({ description: 'Income for the period' })
  income!: number;

  @ApiProperty({ description: 'Expenses for the period' })
  expenses!: number;

  @ApiProperty({ description: 'Net cashflow for the period' })
  net!: number;

  @ApiProperty({ description: 'Transaction count for the period' })
  transactionCount!: number;
}

export class CashflowTimelineDto {
  @ApiProperty({ description: 'Wallet address' })
  walletAddress!: string;

  @ApiProperty({ description: 'Timeline start date' })
  startDate!: Date;

  @ApiProperty({ description: 'Timeline end date' })
  endDate!: Date;

  @ApiProperty({ description: 'Granularity', example: 'daily' })
  granularity!: string;

  @ApiProperty({
    description: 'Timeline entries',
    type: [CashflowTimelineEntryDto],
  })
  entries!: CashflowTimelineEntryDto[];
}

export class PeriodComparisonDto {
  @ApiProperty({ description: 'Wallet address' })
  walletAddress!: string;

  @ApiProperty({
    description: 'Current period data',
    type: 'object',
    properties: {
      startDate: { type: 'string', format: 'date-time' },
      endDate: { type: 'string', format: 'date-time' },
      totalIncome: { type: 'number' },
      totalExpenses: { type: 'number' },
      netCashflow: { type: 'number' },
    },
  })
  currentPeriod!: {
    startDate: Date;
    endDate: Date;
    totalIncome: number;
    totalExpenses: number;
    netCashflow: number;
  };

  @ApiProperty({
    description: 'Previous period data',
    type: 'object',
    properties: {
      startDate: { type: 'string', format: 'date-time' },
      endDate: { type: 'string', format: 'date-time' },
      totalIncome: { type: 'number' },
      totalExpenses: { type: 'number' },
      netCashflow: { type: 'number' },
    },
  })
  previousPeriod!: {
    startDate: Date;
    endDate: Date;
    totalIncome: number;
    totalExpenses: number;
    netCashflow: number;
  };

  @ApiProperty({
    description: 'Period changes',
    type: 'object',
    properties: {
      incomeChange: { type: 'number' },
      expenseChange: { type: 'number' },
      netChange: { type: 'number' },
    },
  })
  changes!: {
    incomeChange: number;
    expenseChange: number;
    netChange: number;
  };
}

export class BreakdownEntryDto {
  @ApiProperty({ description: 'Category name', example: 'Food & Dining' })
  category!: string;

  @ApiProperty({ description: 'Total amount' })
  amount!: number;

  @ApiProperty({ description: 'Percentage of total', example: 35.5 })
  percentage!: number;

  @ApiProperty({ description: 'Transaction count' })
  transactionCount!: number;
}

export class CashflowBreakdownDto {
  @ApiProperty({ description: 'Wallet address' })
  walletAddress!: string;

  @ApiProperty({ description: 'Time period', example: 'month' })
  period!: string;

  @ApiProperty({ description: 'Breakdown start date' })
  startDate!: Date;

  @ApiProperty({ description: 'Breakdown end date' })
  endDate!: Date;

  @ApiProperty({
    description: 'Breakdown entries',
    type: [BreakdownEntryDto],
  })
  breakdown!: BreakdownEntryDto[];
}
