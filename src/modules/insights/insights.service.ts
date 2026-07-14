import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { InsightResponseDto } from './dto/insight-response.dto';

@Injectable()
export class InsightsService {
  constructor(private readonly prisma: PrismaService) {}

  async generateInsights(walletAddress: string): Promise<InsightResponseDto[]> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    await this.prisma.financialInsight.deleteMany({
      where: { walletId: wallet.id },
    });

    const transactions = await this.prisma.transaction.findMany({
      where: {
        OR: [
          { senderWalletId: wallet.id },
          { receiverWalletId: wallet.id },
        ],
      },
      orderBy: { timestamp: 'desc' },
    });

    const insights: InsightResponseDto[] = [];

    const spendingTrend = this.generateSpendingTrendInsight(transactions, wallet.id);
    if (spendingTrend) insights.push(spendingTrend);

    const incomeStability = this.generateIncomeStabilityInsight(transactions, wallet.id);
    if (incomeStability) insights.push(incomeStability);

    const topCounterparties = this.generateTopCounterpartiesInsight(transactions, wallet.id);
    if (topCounterparties) insights.push(topCounterparties);

    const assetDistribution = this.generateAssetDistributionInsight(transactions, wallet.id);
    if (assetDistribution) insights.push(assetDistribution);

    const riskScore = this.generateRiskScoreInsight(transactions, wallet.id);
    if (riskScore) insights.push(riskScore);

    for (const insight of insights) {
      await this.prisma.financialInsight.create({
        data: {
          walletId: wallet.id,
          title: insight.title,
          description: insight.description,
          insightType: insight.insightType,
          metadata: insight.metadata,
        },
      });
    }

    return this.getInsightsByWallet(walletAddress);
  }

  async getInsightsByWallet(walletAddress: string): Promise<InsightResponseDto[]> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const insights = await this.prisma.financialInsight.findMany({
      where: { walletId: wallet.id },
      orderBy: { createdAt: 'desc' },
    });

    return insights.map((i) => ({
      id: i.id,
      walletId: i.walletId,
      title: i.title,
      description: i.description,
      insightType: i.insightType,
      metadata: i.metadata as Record<string, unknown> | null,
      createdAt: i.createdAt,
    }));
  }

  async getInsightById(insightId: string): Promise<InsightResponseDto> {
    const insight = await this.prisma.financialInsight.findUnique({
      where: { id: insightId },
    });

    if (!insight) {
      throw new NotFoundException('Insight not found');
    }

    return {
      id: insight.id,
      walletId: insight.walletId,
      title: insight.title,
      description: insight.description,
      insightType: insight.insightType,
      metadata: insight.metadata as Record<string, unknown> | null,
      createdAt: insight.createdAt,
    };
  }

  async refreshInsights(walletAddress: string): Promise<InsightResponseDto[]> {
    return this.generateInsights(walletAddress);
  }

  private generateSpendingTrendInsight(
    transactions: Array<{
      amount: { toString(): string };
      senderWalletId: string | null;
      receiverWalletId: string | null;
      timestamp: Date;
    }>,
    walletId: string,
  ): InsightResponseDto | null {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const sixtyDaysAgo = new Date(now);
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const currentPeriodSpending = transactions
      .filter(
        (tx) =>
          tx.senderWalletId === walletId &&
          tx.timestamp >= thirtyDaysAgo,
      )
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    const previousPeriodSpending = transactions
      .filter(
        (tx) =>
          tx.senderWalletId === walletId &&
          tx.timestamp >= sixtyDaysAgo &&
          tx.timestamp < thirtyDaysAgo,
      )
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    if (currentPeriodSpending === 0 && previousPeriodSpending === 0) {
      return null;
    }

    const percentChange =
      previousPeriodSpending > 0
        ? ((currentPeriodSpending - previousPeriodSpending) /
            previousPeriodSpending) *
          100
        : 100;

    const trend =
      percentChange > 10
        ? 'increasing'
        : percentChange < -10
          ? 'decreasing'
          : 'stable';

    return {
      id: '',
      walletId,
      title: 'Spending Trend',
      description: `Your spending has ${trend} by ${Math.abs(percentChange).toFixed(1)}% over the last 30 days.`,
      insightType: 'spending_trend',
      metadata: {
        currentPeriodTotal: currentPeriodSpending,
        previousPeriodTotal: previousPeriodSpending,
        percentChange: Math.round(percentChange * 100) / 100,
        trend,
      },
      createdAt: new Date(),
    };
  }

  private generateIncomeStabilityInsight(
    transactions: Array<{
      amount: { toString(): string };
      receiverWalletId: string | null;
      timestamp: Date;
    }>,
    walletId: string,
  ): InsightResponseDto | null {
    const incomeTransactions = transactions.filter(
      (tx) => tx.receiverWalletId === walletId,
    );

    if (incomeTransactions.length < 2) {
      return null;
    }

    const amounts = incomeTransactions.map((tx) => Number(tx.amount));
    const averageIncome =
      amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const incomeVariance =
      amounts.reduce((sum, a) => sum + Math.pow(a - averageIncome, 2), 0) /
      amounts.length;
    const stabilityScore =
      averageIncome > 0
        ? Math.max(0, 1 - Math.sqrt(incomeVariance) / averageIncome)
        : 0;

    return {
      id: '',
      walletId,
      title: 'Income Stability',
      description: `Your income stability score is ${(stabilityScore * 100).toFixed(0)}% based on ${incomeTransactions.length} transactions.`,
      insightType: 'income_stability',
      metadata: {
        averageIncome,
        incomeVariance,
        stabilityScore: Math.round(stabilityScore * 100) / 100,
        transactionCount: incomeTransactions.length,
      },
      createdAt: new Date(),
    };
  }

  private generateTopCounterpartiesInsight(
    transactions: Array<{
      amount: { toString(): string };
      senderWalletId: string | null;
      receiverWalletId: string | null;
    }>,
    walletId: string,
  ): InsightResponseDto | null {
    const counterpartyMap = new Map<
      string,
      { count: number; totalAmount: number }
    >();

    for (const tx of transactions) {
      const counterpartyId =
        tx.senderWalletId === walletId
          ? tx.receiverWalletId
          : tx.senderWalletId;

      if (!counterpartyId) continue;

      const existing = counterpartyMap.get(counterpartyId) || {
        count: 0,
        totalAmount: 0,
      };
      existing.count++;
      existing.totalAmount += Number(tx.amount);
      counterpartyMap.set(counterpartyId, existing);
    }

    const counterparties = Array.from(counterpartyMap.entries())
      .map(([address, data]) => ({
        address,
        transactionCount: data.count,
        totalAmount: data.totalAmount,
      }))
      .sort((a, b) => b.transactionCount - a.transactionCount)
      .slice(0, 5);

    if (counterparties.length === 0) {
      return null;
    }

    return {
      id: '',
      walletId,
      title: 'Top Counterparties',
      description: `You have transacted with ${counterparties.length} counterparties most frequently.`,
      insightType: 'top_counterparties',
      metadata: { counterparties },
      createdAt: new Date(),
    };
  }

  private generateAssetDistributionInsight(
    transactions: Array<{
      amount: { toString(): string };
      assetCode: string;
    }>,
    walletId: string,
  ): InsightResponseDto | null {
    const assetMap = new Map<string, number>();

    for (const tx of transactions) {
      const current = assetMap.get(tx.assetCode) || 0;
      assetMap.set(tx.assetCode, current + Number(tx.amount));
    }

    const totalAmount = Array.from(assetMap.values()).reduce(
      (a, b) => a + b,
      0,
    );

    if (totalAmount === 0) {
      return null;
    }

    const assets = Array.from(assetMap.entries())
      .map(([assetCode, total]) => ({
        assetCode,
        percentage: Math.round((total / totalAmount) * 10000) / 100,
        totalAmount: total,
      }))
      .sort((a, b) => b.percentage - a.percentage);

    return {
      id: '',
      walletId,
      title: 'Asset Distribution',
      description: `Your portfolio is distributed across ${assets.length} assets.`,
      insightType: 'asset_distribution',
      metadata: { assets },
      createdAt: new Date(),
    };
  }

  private generateRiskScoreInsight(
    transactions: Array<{
      amount: { toString(): string };
      senderWalletId: string | null;
      receiverWalletId: string | null;
      timestamp: Date;
    }>,
    walletId: string,
  ): InsightResponseDto | null {
    if (transactions.length === 0) {
      return null;
    }

    const factors: string[] = [];
    let riskScore = 0;

    const largeTransactions = transactions.filter(
      (tx) => Number(tx.amount) > 10000,
    );
    if (largeTransactions.length > 0) {
      riskScore += 20;
      factors.push(
        `${largeTransactions.length} large transactions (>$10,000)`,
      );
    }

    const uniqueCounterparties = new Set(
      transactions.map((tx) =>
        tx.senderWalletId === walletId
          ? tx.receiverWalletId
          : tx.senderWalletId,
      ),
    ).size;

    if (uniqueCounterparties > 50) {
      riskScore += 15;
      factors.push(`High counterparty diversity (${uniqueCounterparties})`);
    }

    const recentTransactions = transactions.filter(
      (tx) =>
        tx.timestamp >=
        new Date(Date.now() - 24 * 60 * 60 * 1000),
    );

    if (recentTransactions.length > 20) {
      riskScore += 10;
      factors.push(
        `${recentTransactions.length} transactions in last 24 hours`,
      );
    }

    riskScore = Math.min(riskScore, 100);

    return {
      id: '',
      walletId,
      title: 'Risk Score',
      description: `Your wallet risk score is ${riskScore}/100.`,
      insightType: 'risk_score',
      metadata: {
        riskScore,
        factors,
      },
      createdAt: new Date(),
    };
  }
}
