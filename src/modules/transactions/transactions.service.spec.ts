import { Test, TestingModule } from '@nestjs/testing';
import { TransactionsService } from './transactions.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('TransactionsService', () => {
  let service: TransactionsService;
  let prisma: {
    transaction: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      count: jest.Mock;
    };
    wallet: {
      findUnique: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      transaction: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        count: jest.fn(),
      },
      wallet: {
        findUnique: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionsService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<TransactionsService>(TransactionsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getTransactionByHash', () => {
    it('should return a transaction', async () => {
      const mockTx = {
        id: '1',
        hash: 'abc123',
        amount: '100.5',
        senderWallet: { address: 'GABC...' },
        receiverWallet: { address: 'GXYZ...' },
        classifications: [],
      };
      prisma.transaction.findUnique.mockResolvedValue(mockTx);

      const result = await service.getTransactionByHash('abc123');
      expect(result.hash).toBe('abc123');
    });

    it('should throw NotFoundException if not found', async () => {
      prisma.transaction.findUnique.mockResolvedValue(null);
      await expect(service.getTransactionByHash('nonexistent')).rejects.toThrow(
        'Transaction not found',
      );
    });
  });

  describe('getTransactionStats', () => {
    it('should return stats for a wallet', async () => {
      prisma.wallet.findUnique.mockResolvedValue({
        id: 'wallet1',
        address: 'GABC...',
      });
      prisma.transaction.findMany
        .mockResolvedValueOnce([{ amount: '100', transactionType: 'EXPENSE' }])
        .mockResolvedValueOnce([{ amount: '200', transactionType: 'INCOME' }]);

      const result = await service.getTransactionStats('GABC...');
      expect(result.totalTransactions).toBe(2);
      expect(result.totalSent).toBe(100);
      expect(result.totalReceived).toBe(200);
    });

    it('should throw NotFoundException if wallet not found', async () => {
      prisma.wallet.findUnique.mockResolvedValue(null);
      await expect(service.getTransactionStats('GXYZ...')).rejects.toThrow(
        'Wallet not found',
      );
    });
  });
});
