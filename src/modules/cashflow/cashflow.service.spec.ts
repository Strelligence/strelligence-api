import { Test, TestingModule } from '@nestjs/testing';
import { CashflowService } from './cashflow.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('CashflowService', () => {
  let service: CashflowService;
  let prisma: {
    wallet: { findUnique: jest.Mock };
    transaction: { findMany: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      wallet: { findUnique: jest.fn() },
      transaction: { findMany: jest.fn() },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [CashflowService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<CashflowService>(CashflowService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getCashflowSummary', () => {
    it('should return cashflow summary', async () => {
      prisma.wallet.findUnique.mockResolvedValue({ id: 'wallet1', address: 'GABC...' });
      prisma.transaction.findMany.mockResolvedValue([
        {
          id: 'tx1',
          amount: { toString: () => '1000' },
          senderWalletId: 'wallet2',
          receiverWalletId: 'wallet1',
        },
        {
          id: 'tx2',
          amount: { toString: () => '500' },
          senderWalletId: 'wallet1',
          receiverWalletId: 'wallet2',
        },
      ]);

      const result = await service.getCashflowSummary('GABC...');
      expect(result.totalIncome).toBe(1000);
      expect(result.totalExpenses).toBe(500);
      expect(result.netCashflow).toBe(500);
    });

    it('should throw NotFoundException if wallet not found', async () => {
      prisma.wallet.findUnique.mockResolvedValue(null);
      await expect(service.getCashflowSummary('GXYZ...')).rejects.toThrow(
        'Wallet not found',
      );
    });
  });

  describe('getCashflowTimeline', () => {
    it('should return timeline data', async () => {
      prisma.wallet.findUnique.mockResolvedValue({ id: 'wallet1', address: 'GABC...' });
      prisma.transaction.findMany.mockResolvedValue([]);

      const startDate = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      const endDate = new Date();

      const result = await service.getCashflowTimeline(
        'GABC...',
        startDate,
        endDate,
      );
      expect(result.entries).toBeDefined();
      expect(Array.isArray(result.entries)).toBe(true);
    });
  });

  describe('getPeriodComparison', () => {
    it('should compare two periods', async () => {
      prisma.wallet.findUnique.mockResolvedValue({ id: 'wallet1', address: 'GABC...' });
      prisma.transaction.findMany
        .mockResolvedValueOnce([
          { amount: { toString: () => '1000' }, senderWalletId: null, receiverWalletId: 'wallet1' },
        ])
        .mockResolvedValueOnce([
          { amount: { toString: () => '800' }, senderWalletId: null, receiverWalletId: 'wallet1' },
        ]);

      const result = await service.getPeriodComparison(
        'GABC...',
        new Date(),
        new Date(),
        new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      );
      expect(result.changes).toBeDefined();
      expect(result.currentPeriod).toBeDefined();
      expect(result.previousPeriod).toBeDefined();
    });
  });
});
