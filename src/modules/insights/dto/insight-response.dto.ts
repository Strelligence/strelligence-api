import { ApiProperty } from '@nestjs/swagger';

export class InsightResponseDto {
  @ApiProperty({ description: 'Insight ID' })
  id!: string;

  @ApiProperty({ description: 'Wallet ID' })
  walletId!: string;

  @ApiProperty({ description: 'Insight title', example: 'Spending Trend' })
  title!: string;

  @ApiProperty({
    description: 'Insight description',
    example: 'Your spending has increased by 15% compared to last month',
  })
  description!: string;

  @ApiProperty({ description: 'Insight type', example: 'spending_trend' })
  insightType!: string;

  @ApiProperty({
    description: 'Additional metadata',
    nullable: true,
    type: 'object',
    additionalProperties: true,
  })
  metadata!: Record<string, unknown> | null;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;
}

export class SpendingTrendMetadata {
  @ApiProperty({ description: 'Current period total' })
  currentPeriodTotal!: number;

  @ApiProperty({ description: 'Previous period total' })
  previousPeriodTotal!: number;

  @ApiProperty({ description: 'Percentage change' })
  percentChange!: number;

  @ApiProperty({
    description: 'Trend direction',
    enum: ['increasing', 'decreasing', 'stable'],
  })
  trend!: 'increasing' | 'decreasing' | 'stable';
}

export class IncomeStabilityMetadata {
  @ApiProperty({ description: 'Average income' })
  averageIncome!: number;

  @ApiProperty({ description: 'Income variance' })
  incomeVariance!: number;

  @ApiProperty({ description: 'Stability score (0-100)' })
  stabilityScore!: number;

  @ApiProperty({ description: 'Transaction count' })
  transactionCount!: number;
}

export class TopCounterpartiesMetadata {
  @ApiProperty({
    description: 'Top counterparties',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        address: { type: 'string' },
        transactionCount: { type: 'number' },
        totalAmount: { type: 'number' },
      },
    },
  })
  counterparties!: {
    address: string;
    transactionCount: number;
    totalAmount: number;
  }[];
}

export class AssetDistributionMetadata {
  @ApiProperty({
    description: 'Asset distribution',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        assetCode: { type: 'string' },
        percentage: { type: 'number' },
        totalAmount: { type: 'number' },
      },
    },
  })
  assets!: {
    assetCode: string;
    percentage: number;
    totalAmount: number;
  }[];
}

export class RiskScoreMetadata {
  @ApiProperty({ description: 'Risk score (0-100)' })
  riskScore!: number;

  @ApiProperty({ description: 'Risk factors', type: [String] })
  factors!: string[];
}
