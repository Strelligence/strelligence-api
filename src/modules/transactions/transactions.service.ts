import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TransactionType } from '@prisma/client';
import { TransactionQueryDto } from './dto/transaction-query.dto';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  async getTransactions(filters: TransactionQueryDto) {
    const { wallet, type, asset, from, to, page, limit, cursor } = filters;

    const where: Record<string, unknown> = {};

    if (wallet) {
      where.OR = [
        { senderWallet: { address: wallet } },
        { receiverWallet: { address: wallet } },
      ];
    }

    if (type) {
      where.transactionType = type;
    }

    if (asset) {
      where.assetCode = asset;
    }

    if (from || to) {
      where.timestamp = {};
      if (from)
        (where.timestamp as Record<string, unknown>).gte = new Date(from);
      if (to) (where.timestamp as Record<string, unknown>).lte = new Date(to);
    }

    if (cursor) {
      where.createdAt = {
        ...(where.createdAt || {}),
        gt: new Date(cursor),
      };
    }

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        take: limit + 1,
        skip: (page - 1) * limit,
        include: {
          senderWallet: { select: { address: true } },
          receiverWallet: { select: { address: true } },
        },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    const hasNext = data.length > limit;
    const items = hasNext ? data.slice(0, limit) : data;
    const nextCursor =
      hasNext && items.length > 0
        ? items[items.length - 1].createdAt.toISOString()
        : null;

    return {
      data: items.map((tx) => ({
        id: tx.id,
        hash: tx.hash,
        senderWalletId: tx.senderWalletId,
        receiverWalletId: tx.receiverWalletId,
        amount: tx.amount.toString(),
        assetCode: tx.assetCode,
        memo: tx.memo,
        transactionType: tx.transactionType,
        timestamp: tx.timestamp,
        createdAt: tx.createdAt,
      })),
      meta: {
        total,
        page,
        limit,
        hasNext,
        cursor: nextCursor,
      },
    };
  }

  async getTransactionByHash(hash: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { hash },
      include: {
        senderWallet: { select: { address: true } },
        receiverWallet: { select: { address: true } },
        classifications: true,
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return {
      id: transaction.id,
      hash: transaction.hash,
      senderWalletId: transaction.senderWalletId,
      senderWalletAddress: transaction.senderWallet?.address,
      receiverWalletId: transaction.receiverWalletId,
      receiverWalletAddress: transaction.receiverWallet?.address,
      amount: transaction.amount.toString(),
      assetCode: transaction.assetCode,
      memo: transaction.memo,
      transactionType: transaction.transactionType,
      timestamp: transaction.timestamp,
      createdAt: transaction.createdAt,
      classifications: transaction.classifications,
    };
  }

  async getTransactionsByWallet(walletAddress: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    return this.prisma.transaction.findMany({
      where: {
        OR: [{ senderWalletId: wallet.id }, { receiverWalletId: wallet.id }],
      },
      orderBy: { timestamp: 'desc' },
      include: {
        senderWallet: { select: { address: true } },
        receiverWallet: { select: { address: true } },
      },
    });
  }

  async getTransactionStats(walletAddress: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address: walletAddress },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const sentTransactions = await this.prisma.transaction.findMany({
      where: { senderWalletId: wallet.id },
    });

    const receivedTransactions = await this.prisma.transaction.findMany({
      where: { receiverWalletId: wallet.id },
    });

    const totalSent = sentTransactions.reduce(
      (sum, tx) => sum + Number(tx.amount),
      0,
    );
    const totalReceived = receivedTransactions.reduce(
      (sum, tx) => sum + Number(tx.amount),
      0,
    );

    const allTransactions = [...sentTransactions, ...receivedTransactions];
    const byType: Record<TransactionType, number> = {
      INCOME: 0,
      EXPENSE: 0,
      TRANSFER: 0,
      SUBSCRIPTION: 0,
      SAVINGS: 0,
      INVESTMENT: 0,
      PAYROLL: 0,
      UNKNOWN: 0,
    };

    for (const tx of allTransactions) {
      byType[tx.transactionType]++;
    }

    return {
      walletAddress,
      totalTransactions: allTransactions.length,
      totalSent,
      totalReceived,
      byType,
    };
  }
}
