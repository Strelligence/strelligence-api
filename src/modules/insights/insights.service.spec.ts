import { Test, TestingModule } from '@nestjs/testing';
import { InsightsService } from './insights.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('InsightsService', () => {
  let service: InsightsService;
  let prisma: {
    wallet: { findUnique: jest.Mock };
    transaction: { findMany: jest.Mock };
    financialInsight: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      create: jest.Mock;
      deleteMany: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      wallet: { findUnique: jest.fn() },
      transaction: { findMany: jest.fn() },
      financialInsight: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        create: jest.fn(),
        deleteMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [InsightsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<InsightsService>(InsightsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateInsights', () => {
    it('should generate insights for a wallet', async () => {
      prisma.wallet.findUnique.mockResolvedValue({ id: 'wallet1', address: 'GABC...' });
      prisma.transaction.findMany.mockResolvedValue([
        {
          id: 'tx1',
          amount: { toString: () => '500' },
          senderWalletId: 'wallet1',
          receiverWalletId: 'wallet2',
          assetCode: 'USDC',
          timestamp: new Date(),
        },
        {
          id: 'tx2',
          amount: { toString: () => '300' },
          senderWalletId: 'wallet2',
          receiverWalletId: 'wallet1',
          assetCode: 'USDC',
          timestamp: new Date(),
        },
      ]);
      prisma.financialInsight.deleteMany.mockResolvedValue({ count: 0 });
      prisma.financialInsight.create.mockResolvedValue({});
      prisma.financialInsight.findMany.mockResolvedValue([]);

      const result = await service.generateInsights('GABC...');
      expect(result).toBeDefined();
      expect(prisma.financialInsight.deleteMany).toHaveBeenCalled();
    });

    it('should throw NotFoundException if wallet not found', async () => {
      prisma.wallet.findUnique.mockResolvedValue(null);
      await expect(service.generateInsights('GXYZ...')).rejects.toThrow(
        'Wallet not found',
      );
    });
  });

  describe('getInsightById', () => {
    it('should return an insight', async () => {
      prisma.financialInsight.findUnique.mockResolvedValue({
        id: 'insight1',
        walletId: 'wallet1',
        title: 'Test',
        description: 'Test description',
        insightType: 'test',
        metadata: null,
        createdAt: new Date(),
      });

      const result = await service.getInsightById('insight1');
      expect(result.title).toBe('Test');
    });

    it('should throw NotFoundException if insight not found', async () => {
      prisma.financialInsight.findUnique.mockResolvedValue(null);
      await expect(service.getInsightById('nonexistent')).rejects.toThrow(
        'Insight not found',
      );
    });
  });
});
