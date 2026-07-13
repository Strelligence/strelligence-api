import {
  Injectable,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Wallet } from '@prisma/client';

@Injectable()
export class WalletsService {
  constructor(private readonly prisma: PrismaService) {}

  async registerWallet(userId: string, address: string): Promise<Wallet> {
    const existing = await this.prisma.wallet.findUnique({
      where: { address },
    });
    if (existing) {
      throw new ConflictException('Wallet address already registered');
    }

    return this.prisma.wallet.create({
      data: {
        address,
        userId,
      },
    });
  }

  async getWalletByAddress(address: string): Promise<Wallet | null> {
    return this.prisma.wallet.findUnique({
      where: { address },
      include: { user: true },
    });
  }

  async getWalletsByUser(userId: string): Promise<Wallet[]> {
    return this.prisma.wallet.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getWalletSummary(address: string) {
    const wallet = await this.prisma.wallet.findUnique({
      where: { address },
      include: {
        sentTransactions: {
          orderBy: { timestamp: 'desc' },
          take: 1,
        },
        receivedTransactions: {
          orderBy: { timestamp: 'desc' },
          take: 1,
        },
        _count: {
          select: {
            sentTransactions: true,
            receivedTransactions: true,
          },
        },
      },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    const transactionCount =
      wallet._count.sentTransactions + wallet._count.receivedTransactions;

    return {
      id: wallet.id,
      address: wallet.address,
      userId: wallet.userId,
      createdAt: wallet.createdAt,
      transactionCount,
      sentCount: wallet._count.sentTransactions,
      receivedCount: wallet._count.receivedTransactions,
      recentActivity: {
        lastSentAt: wallet.sentTransactions[0]?.timestamp || null,
        lastReceivedAt: wallet.receivedTransactions[0]?.timestamp || null,
      },
    };
  }

  async removeWallet(walletId: string, userId: string): Promise<void> {
    const wallet = await this.prisma.wallet.findUnique({
      where: { id: walletId },
    });

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    if (wallet.userId !== userId) {
      throw new ForbiddenException(
        'Only wallet owner can remove a wallet link',
      );
    }

    await this.prisma.wallet.delete({
      where: { id: walletId },
    });
  }
}
