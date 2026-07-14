import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RecurringPatternResponseDto } from './dto/recurring-pattern-response.dto';

interface TransactionGroup {
  key: string;
  transactions: {
    id: string;
    hash: string;
    amount: number;
    timestamp: Date;
    senderWalletId: string | null;
    receiverWalletId: string | null;
    assetCode: string;
  }[];
}

@Injectable()
export class RecurringDetectionService {
  constructor(private readonly prisma: PrismaService) {}

  async detectPatterns(
    walletAddress: string,
  ): Promise<RecurringPatternResponseDto[]> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const transactions = await this.prisma.transaction.findMany({
      where: {
        OR: [
          { senderWalletId: wallet.id },
          { receiverWalletId: wallet.id },
        ],
      },
      orderBy: { timestamp: 'asc' },
      select: {
        id: true,
        hash: true,
        amount: true,
        timestamp: true,
        senderWalletId: true,
        receiverWalletId: true,
        assetCode: true,
      },
    });

    const groups = this.groupTransactions(transactions, wallet.id);
    const patterns: RecurringPatternResponseDto[] = [];

    for (const group of groups) {
      const pattern = this.analyzeGroup(group, wallet.id);
      if (pattern) {
        const existing = await this.prisma.recurringPattern.findFirst({
          where: {
            walletId: wallet.id,
            assetCode: pattern.assetCode,
            intervalDays: pattern.intervalDays,
          },
        });

        if (existing) {
          const updated = await this.prisma.recurringPattern.update({
            where: { id: existing.id },
            data: {
              averageAmount: pattern.averageAmount,
              confidenceScore: pattern.confidenceScore,
              lastDetectedAt: new Date(),
            },
          });
          patterns.push(this.mapToDto(updated));
        } else {
          const created = await this.prisma.recurringPattern.create({
            data: {
              walletId: wallet.id,
              assetCode: pattern.assetCode,
              averageAmount: pattern.averageAmount,
              intervalDays: pattern.intervalDays,
              confidenceScore: pattern.confidenceScore,
              firstDetectedAt: new Date(),
              lastDetectedAt: new Date(),
            },
          });
          patterns.push(this.mapToDto(created));
        }
      }
    }

    return patterns;
  }

  async getPatternsByWallet(
    walletAddress: string,
  ): Promise<RecurringPatternResponseDto[]> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const patterns = await this.prisma.recurringPattern.findMany({
      where: { walletId: wallet.id },
      orderBy: { confidenceScore: 'desc' },
    });

    return patterns.map((p) => this.mapToDto(p));
  }

  async getPatternById(patternId: string) {
    const pattern = await this.prisma.recurringPattern.findUnique({
      where: { id: patternId },
      include: {
        wallet: {
          select: {
            sentTransactions: {
              orderBy: { timestamp: 'desc' },
              take: 10,
              select: {
                id: true,
                hash: true,
                amount: true,
                timestamp: true,
                senderWalletId: true,
                receiverWalletId: true,
              },
            },
            receivedTransactions: {
              orderBy: { timestamp: 'desc' },
              take: 10,
              select: {
                id: true,
                hash: true,
                amount: true,
                timestamp: true,
                senderWalletId: true,
                receiverWalletId: true,
              },
            },
          },
        },
      },
    });

    if (!pattern) {
      throw new NotFoundException('Pattern not found');
    }

    return {
      id: pattern.id,
      walletId: pattern.walletId,
      merchantName: pattern.merchantName,
      assetCode: pattern.assetCode,
      averageAmount: pattern.averageAmount.toString(),
      intervalDays: pattern.intervalDays,
      confidenceScore: pattern.confidenceScore,
      firstDetectedAt: pattern.firstDetectedAt,
      lastDetectedAt: pattern.lastDetectedAt,
      createdAt: pattern.createdAt,
      transactions: [
        ...pattern.wallet.sentTransactions,
        ...pattern.wallet.receivedTransactions,
      ]
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .slice(0, 10),
    };
  }

  async markAsConfirmed(patternId: string, userId: string): Promise<void> {
    const pattern = await this.prisma.recurringPattern.findUnique({
      where: { id: patternId },
      include: { wallet: true },
    });

    if (!pattern) {
      throw new NotFoundException('Pattern not found');
    }

    if (pattern.wallet.userId !== userId) {
      throw new ForbiddenException('Only wallet owner can confirm patterns');
    }

    await this.prisma.recurringPattern.update({
      where: { id: patternId },
      data: { confidenceScore: 1.0 },
    });
  }

  async dismissPattern(patternId: string, userId: string): Promise<void> {
    const pattern = await this.prisma.recurringPattern.findUnique({
      where: { id: patternId },
      include: { wallet: true },
    });

    if (!pattern) {
      throw new NotFoundException('Pattern not found');
    }

    if (pattern.wallet.userId !== userId) {
      throw new ForbiddenException('Only wallet owner can dismiss patterns');
    }

    await this.prisma.recurringPattern.delete({
      where: { id: patternId },
    });
  }

  private groupTransactions(
    transactions: Array<{
      id: string;
      hash: string;
      amount: { toString(): string };
      timestamp: Date;
      senderWalletId: string | null;
      receiverWalletId: string | null;
      assetCode: string;
    }>,
    walletId: string,
  ): TransactionGroup[] {
    const groups = new Map<string, TransactionGroup>();

    for (const tx of transactions) {
      const isSender = tx.senderWalletId === walletId;
      const counterpartyId = isSender
        ? tx.receiverWalletId
        : tx.senderWalletId;
      const direction = isSender ? 'out' : 'in';
      const key = `${counterpartyId || 'unknown'}_${tx.assetCode}_${direction}`;

      if (!groups.has(key)) {
        groups.set(key, {
          key,
          transactions: [],
        });
      }

      groups.get(key)!.transactions.push({
        id: tx.id,
        hash: tx.hash,
        amount: Number(tx.amount),
        timestamp: tx.timestamp,
        senderWalletId: tx.senderWalletId,
        receiverWalletId: tx.receiverWalletId,
        assetCode: tx.assetCode,
      });
    }

    return Array.from(groups.values());
  }

  private analyzeGroup(
    group: TransactionGroup,
    walletId: string,
  ): {
    assetCode: string;
    averageAmount: number;
    intervalDays: number;
    confidenceScore: number;
  } | null {
    if (group.transactions.length < 3) {
      return null;
    }

    const amounts = group.transactions.map((t) => t.amount);
    const avgAmount = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    const maxDeviation = Math.max(
      ...amounts.map((a) => Math.abs(a - avgAmount)),
    );
    const coefficientOfVariation = avgAmount > 0 ? maxDeviation / avgAmount : 0;

    if (coefficientOfVariation > 0.2) {
      return null;
    }

    const intervals: number[] = [];
    for (let i = 1; i < group.transactions.length; i++) {
      const diff =
        group.transactions[i].timestamp.getTime() -
        group.transactions[i - 1].timestamp.getTime();
      intervals.push(diff / (1000 * 60 * 60 * 24));
    }

    if (intervals.length === 0) {
      return null;
    }

    const avgInterval =
      intervals.reduce((a, b) => a + b, 0) / intervals.length;
    const intervalVariance =
      intervals.reduce((sum, i) => sum + Math.pow(i - avgInterval, 2), 0) /
      intervals.length;
    const intervalStdDev = Math.sqrt(intervalVariance);
    const intervalConsistency =
      avgInterval > 0 ? 1 - Math.min(intervalStdDev / avgInterval, 1) : 0;

    const amountConsistency = 1 - coefficientOfVariation;
    const transactionCount = group.transactions.length;
    const countScore = Math.min(transactionCount / 10, 1);

    const confidenceScore =
      amountConsistency * 0.4 + intervalConsistency * 0.4 + countScore * 0.2;

    return {
      assetCode: group.transactions[0].assetCode,
      averageAmount: avgAmount,
      intervalDays: Math.round(avgInterval),
      confidenceScore: Math.round(confidenceScore * 100) / 100,
    };
  }

  private mapToDto(pattern: {
    id: string;
    walletId: string;
    merchantName: string | null;
    assetCode: string;
    averageAmount: { toString(): string };
    intervalDays: number;
    confidenceScore: number;
    firstDetectedAt: Date;
    lastDetectedAt: Date;
    createdAt: Date;
  }): RecurringPatternResponseDto {
    return {
      id: pattern.id,
      walletId: pattern.walletId,
      merchantName: pattern.merchantName,
      assetCode: pattern.assetCode,
      averageAmount: pattern.averageAmount.toString(),
      intervalDays: pattern.intervalDays,
      confidenceScore: pattern.confidenceScore,
      firstDetectedAt: pattern.firstDetectedAt,
      lastDetectedAt: pattern.lastDetectedAt,
      createdAt: pattern.createdAt,
    };
  }
}
