import { Test, TestingModule } from '@nestjs/testing';
import { RecurringDetectionService } from './recurring-detection.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('RecurringDetectionService', () => {
  let service: RecurringDetectionService;
  let prisma: {
    wallet: { findUnique: jest.Mock };
    transaction: { findMany: jest.Mock };
    recurringPattern: {
      findFirst: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      wallet: { findUnique: jest.fn() },
      transaction: { findMany: jest.fn() },
      recurringPattern: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RecurringDetectionService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<RecurringDetectionService>(RecurringDetectionService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('detectPatterns', () => {
    it('should detect recurring patterns from transactions', async () => {
      prisma.wallet.findUnique.mockResolvedValue({ id: 'wallet1', address: 'GABC...' });

      const now = new Date();
      const transactions = [];
      for (let i = 0; i < 5; i++) {
        const date = new Date(now);
        date.setDate(date.getDate() - i * 30);
        transactions.push({
          id: `tx${i}`,
          hash: `hash${i}`,
          amount: { toString: () => '100' },
          timestamp: date,
          senderWalletId: 'wallet1',
          receiverWalletId: 'counterparty1',
          assetCode: 'USDC',
        });
      }
      prisma.transaction.findMany.mockResolvedValue(transactions);
      prisma.recurringPattern.findFirst.mockResolvedValue(null);
      prisma.recurringPattern.create.mockResolvedValue({
        id: 'pattern1',
        walletId: 'wallet1',
        merchantName: null,
        assetCode: 'USDC',
        averageAmount: { toString: () => '100' },
        intervalDays: 30,
        confidenceScore: 0.8,
        firstDetectedAt: new Date(),
        lastDetectedAt: new Date(),
        createdAt: new Date(),
      });

      const result = await service.detectPatterns('GABC...');
      expect(result).toHaveLength(1);
      expect(result[0].assetCode).toBe('USDC');
    });

    it('should throw NotFoundException if wallet not found', async () => {
      prisma.wallet.findUnique.mockResolvedValue(null);
      await expect(service.detectPatterns('GXYZ...')).rejects.toThrow(
        'Wallet not found',
      );
    });
  });

  describe('getPatternsByWallet', () => {
    it('should return patterns for a wallet', async () => {
      prisma.wallet.findUnique.mockResolvedValue({ id: 'wallet1', address: 'GABC...' });
      prisma.recurringPattern.findMany.mockResolvedValue([
        {
          id: 'pattern1',
          walletId: 'wallet1',
          merchantName: null,
          assetCode: 'USDC',
          averageAmount: { toString: () => '100' },
          intervalDays: 30,
          confidenceScore: 0.8,
          firstDetectedAt: new Date(),
          lastDetectedAt: new Date(),
          createdAt: new Date(),
        },
      ]);

      const result = await service.getPatternsByWallet('GABC...');
      expect(result).toHaveLength(1);
    });
  });

  describe('dismissPattern', () => {
    it('should dismiss a pattern', async () => {
      prisma.recurringPattern.findUnique.mockResolvedValue({
        id: 'pattern1',
        wallet: { userId: 'user1' },
      });
      prisma.recurringPattern.delete.mockResolvedValue({});

      await service.dismissPattern('pattern1', 'user1');
      expect(prisma.recurringPattern.delete).toHaveBeenCalledWith({
        where: { id: 'pattern1' },
      });
    });

    it('should throw ForbiddenException if not owner', async () => {
      prisma.recurringPattern.findUnique.mockResolvedValue({
        id: 'pattern1',
        wallet: { userId: 'user2' },
      });
      await expect(
        service.dismissPattern('pattern1', 'user1'),
      ).rejects.toThrow('Only wallet owner can dismiss patterns');
    });
  });
});
