export interface InsightResponseDto {
  id: string;
  walletId: string;
  title: string;
  description: string;
  insightType: string;
  metadata: Record<string, unknown> | null;
  createdAt: Date;
}

export interface SpendingTrendMetadata {
  currentPeriodTotal: number;
  previousPeriodTotal: number;
  percentChange: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface IncomeStabilityMetadata {
  averageIncome: number;
  incomeVariance: number;
  stabilityScore: number;
  transactionCount: number;
}

export interface TopCounterpartiesMetadata {
  counterparties: {
    address: string;
    transactionCount: number;
    totalAmount: number;
  }[];
}

export interface AssetDistributionMetadata {
  assets: {
    assetCode: string;
    percentage: number;
    totalAmount: number;
  }[];
}

export interface RiskScoreMetadata {
  riskScore: number;
  factors: string[];
}
