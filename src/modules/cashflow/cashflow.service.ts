import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TransactionType } from '@prisma/client';
import {
  CashflowSummaryDto,
  CashflowTimelineDto,
  CashflowTimelineEntryDto,
  PeriodComparisonDto,
  CashflowBreakdownDto,
  BreakdownEntryDto,
} from './dto/cashflow-response.dto';

@Injectable()
export class CashflowService {
  constructor(private readonly prisma: PrismaService) {}

  async getCashflowSummary(
    walletAddress: string,
    period: string = 'month',
  ): Promise<CashflowSummaryDto> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const { startDate, endDate } = this.getPeriodDates(period);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        OR: [
          { senderWalletId: wallet.id },
          { receiverWalletId: wallet.id },
        ],
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
    });

    const totalIncome = transactions
      .filter((tx) => tx.receiverWalletId === wallet.id)
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    const totalExpenses = transactions
      .filter((tx) => tx.senderWalletId === wallet.id)
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    return {
      walletAddress,
      period,
      startDate,
      endDate,
      totalIncome,
      totalExpenses,
      netCashflow: totalIncome - totalExpenses,
      transactionCount: transactions.length,
    };
  }

  async getCashflowTimeline(
    walletAddress: string,
    startDate: Date,
    endDate: Date,
    granularity: string = 'daily',
  ): Promise<CashflowTimelineDto> {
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
        timestamp: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: { timestamp: 'asc' },
    });

    const grouped = this.groupTransactionsByPeriod(
      transactions,
      wallet.id,
      granularity,
      startDate,
      endDate,
    );

    return {
      walletAddress,
      startDate,
      endDate,
      granularity,
      entries: grouped,
    };
  }

  async getPeriodComparison(
    walletAddress: string,
    currentStart: Date,
    currentEnd: Date,
    previousStart: Date,
    previousEnd: Date,
  ): Promise<PeriodComparisonDto> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const [currentTransactions, previousTransactions] = await Promise.all([
      this.prisma.transaction.findMany({
        where: {
          OR: [
            { senderWalletId: wallet.id },
            { receiverWalletId: wallet.id },
          ],
          timestamp: { gte: currentStart, lte: currentEnd },
        },
      }),
      this.prisma.transaction.findMany({
        where: {
          OR: [
            { senderWalletId: wallet.id },
            { receiverWalletId: wallet.id },
          ],
          timestamp: { gte: previousStart, lte: previousEnd },
        },
      }),
    ]);

    const currentIncome = currentTransactions
      .filter((tx) => tx.receiverWalletId === wallet.id)
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    const currentExpenses = currentTransactions
      .filter((tx) => tx.senderWalletId === wallet.id)
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    const previousIncome = previousTransactions
      .filter((tx) => tx.receiverWalletId === wallet.id)
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    const previousExpenses = previousTransactions
      .filter((tx) => tx.senderWalletId === wallet.id)
      .reduce((sum, tx) => sum + Number(tx.amount), 0);

    return {
      walletAddress,
      currentPeriod: {
        startDate: currentStart,
        endDate: currentEnd,
        totalIncome: currentIncome,
        totalExpenses: currentExpenses,
        netCashflow: currentIncome - currentExpenses,
      },
      previousPeriod: {
        startDate: previousStart,
        endDate: previousEnd,
        totalIncome: previousIncome,
        totalExpenses: previousExpenses,
        netCashflow: previousIncome - previousExpenses,
      },
      changes: {
        incomeChange: this.calculatePercentChange(
          previousIncome,
          currentIncome,
        ),
        expenseChange: this.calculatePercentChange(
          previousExpenses,
          currentExpenses,
        ),
        netChange: this.calculatePercentChange(
          previousIncome - previousExpenses,
          currentIncome - currentExpenses,
        ),
      },
    };
  }

  async getIncomeBreakdown(
    walletAddress: string,
    period: string = 'month',
  ): Promise<CashflowBreakdownDto> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const { startDate, endDate } = this.getPeriodDates(period);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        receiverWalletId: wallet.id,
        timestamp: { gte: startDate, lte: endDate },
      },
    });

    return this.buildBreakdown(walletAddress, period, startDate, endDate, transactions, true);
  }

  async getExpenseBreakdown(
    walletAddress: string,
    period: string = 'month',
  ): Promise<CashflowBreakdownDto> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const { startDate, endDate } = this.getPeriodDates(period);

    const transactions = await this.prisma.transaction.findMany({
      where: {
        senderWalletId: wallet.id,
        timestamp: { gte: startDate, lte: endDate },
      },
    });

    return this.buildBreakdown(walletAddress, period, startDate, endDate, transactions, false);
  }

  private buildBreakdown(
    walletAddress: string,
    period: string,
    startDate: Date,
    endDate: Date,
    transactions: Array<{
      amount: { toString(): string };
      transactionType: TransactionType;
    }>,
    isIncome: boolean,
  ): CashflowBreakdownDto {
    const categoryMap = new Map<string, { amount: number; count: number }>();

    for (const tx of transactions) {
      const category = tx.transactionType;
      const existing = categoryMap.get(category) || { amount: 0, count: 0 };
      existing.amount += Number(tx.amount);
      existing.count++;
      categoryMap.set(category, existing);
    }

    const totalAmount = Array.from(categoryMap.values()).reduce(
      (sum, c) => sum + c.amount,
      0,
    );

    const breakdown: BreakdownEntryDto[] = Array.from(categoryMap.entries())
      .map(([category, data]) => ({
        category,
        amount: data.amount,
        percentage:
          totalAmount > 0
            ? Math.round((data.amount / totalAmount) * 10000) / 100
            : 0,
        transactionCount: data.count,
      }))
      .sort((a, b) => b.amount - a.amount);

    return {
      walletAddress,
      period,
      startDate,
      endDate,
      breakdown,
    };
  }

  private getPeriodDates(period: string): { startDate: Date; endDate: Date } {
    const endDate = new Date();
    const startDate = new Date();

    switch (period) {
      case 'day':
        startDate.setDate(startDate.getDate() - 1);
        break;
      case 'week':
        startDate.setDate(startDate.getDate() - 7);
        break;
      case 'month':
        startDate.setMonth(startDate.getMonth() - 1);
        break;
      case 'year':
        startDate.setFullYear(startDate.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(startDate.getMonth() - 1);
    }

    return { startDate, endDate };
  }

  private groupTransactionsByPeriod(
    transactions: Array<{
      amount: { toString(): string };
      senderWalletId: string | null;
      receiverWalletId: string | null;
      timestamp: Date;
    }>,
    walletId: string,
    granularity: string,
    startDate: Date,
    endDate: Date,
  ): CashflowTimelineEntryDto[] {
    const grouped = new Map<
      string,
      { income: number; expenses: number; count: number }
    >();

    const current = new Date(startDate);
    while (current <= endDate) {
      const key = this.getDateKey(current, granularity);
      if (!grouped.has(key)) {
        grouped.set(key, { income: 0, expenses: 0, count: 0 });
      }
      this.advanceDate(current, granularity);
    }

    for (const tx of transactions) {
      const key = this.getDateKey(tx.timestamp, granularity);
      const entry = grouped.get(key) || { income: 0, expenses: 0, count: 0 };

      if (tx.receiverWalletId === walletId) {
        entry.income += Number(tx.amount);
      } else {
        entry.expenses += Number(tx.amount);
      }
      entry.count++;
      grouped.set(key, entry);
    }

    return Array.from(grouped.entries())
      .map(([date, data]) => ({
        date,
        income: data.income,
        expenses: data.expenses,
        net: data.income - data.expenses,
        transactionCount: data.count,
      }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }

  private getDateKey(date: Date, granularity: string): string {
    switch (granularity) {
      case 'weekly':
        const weekStart = new Date(date);
        weekStart.setDate(weekStart.getDate() - weekStart.getDay());
        return weekStart.toISOString().split('T')[0];
      case 'monthly':
        return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      default:
        return date.toISOString().split('T')[0];
    }
  }

  private advanceDate(date: Date, granularity: string): void {
    switch (granularity) {
      case 'weekly':
        date.setDate(date.getDate() + 7);
        break;
      case 'monthly':
        date.setMonth(date.getMonth() + 1);
        break;
      default:
        date.setDate(date.getDate() + 1);
    }
  }

  private calculatePercentChange(previous: number, current: number): number {
    if (previous === 0) {
      return current > 0 ? 100 : 0;
    }
    return Math.round(((current - previous) / previous) * 10000) / 100;
  }
}
