import { Test, TestingModule } from '@nestjs/testing';
import { ClassificationService } from './classification.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('ClassificationService', () => {
  let service: ClassificationService;
  let prisma: {
    transaction: {
      findUnique: jest.Mock;
      update: jest.Mock;
    };
    transactionClassification: {
      create: jest.Mock;
      findMany: jest.Mock;
      deleteMany: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      transaction: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      transactionClassification: {
        create: jest.fn(),
        findMany: jest.fn(),
        deleteMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClassificationService,
        { provide: PrismaService, useValue: prisma },
      ],
    }).compile();

    service = module.get<ClassificationService>(ClassificationService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('classifyTransaction', () => {
    it('should classify a transaction with matching rules', async () => {
      prisma.transaction.findUnique.mockResolvedValue({
        id: 'tx1',
        amount: '5000',
        assetCode: 'USDC',
        memo: 'monthly subscription',
        senderWallet: { address: 'GABC...' },
        receiverWallet: { address: 'GXYZ...' },
      });

      const mockClassification = {
        id: 'cl1',
        transactionId: 'tx1',
        classification: 'SUBSCRIPTION',
        confidenceScore: 0.8,
        source: 'RULE_ENGINE',
        reasoning: 'Memo contains subscription-related keyword: "subscription"',
      };
      prisma.transactionClassification.create.mockResolvedValue(
        mockClassification,
      );
      prisma.transaction.update.mockResolvedValue({});

      const result = await service.classifyTransaction('tx1');
      expect(result.classification).toBe('SUBSCRIPTION');
      expect(result.confidenceScore).toBe(0.8);
    });

    it('should throw NotFoundException if transaction not found', async () => {
      prisma.transaction.findUnique.mockResolvedValue(null);
      await expect(service.classifyTransaction('nonexistent')).rejects.toThrow(
        'Transaction not found',
      );
    });

    it('should return UNKNOWN when no rules match', async () => {
      prisma.transaction.findUnique.mockResolvedValue({
        id: 'tx1',
        amount: '50',
        assetCode: 'USDC',
        memo: null,
        senderWallet: null,
        receiverWallet: null,
      });

      prisma.transactionClassification.create.mockResolvedValue({
        id: 'cl1',
        transactionId: 'tx1',
        classification: 'UNKNOWN',
        confidenceScore: 0,
        source: 'RULE_ENGINE',
        reasoning: 'No rules matched this transaction',
      });
      prisma.transaction.update.mockResolvedValue({});

      const result = await service.classifyTransaction('tx1');
      expect(result.classification).toBe('UNKNOWN');
    });
  });

  describe('bulkClassify', () => {
    it('should classify multiple transactions', async () => {
      prisma.transaction.findUnique
        .mockResolvedValueOnce({
          id: 'tx1',
          amount: '5000',
          assetCode: 'USDC',
          memo: 'salary payment',
          senderWallet: { address: 'GABC...' },
          receiverWallet: null,
        })
        .mockResolvedValueOnce({
          id: 'tx2',
          amount: '50',
          assetCode: 'USDC',
          memo: null,
          senderWallet: null,
          receiverWallet: null,
        });

      prisma.transactionClassification.create
        .mockResolvedValueOnce({
          transactionId: 'tx1',
          classification: 'PAYROLL',
          confidenceScore: 0.8,
          reasoning: 'Memo contains payroll-related keyword: "salary"',
        })
        .mockResolvedValueOnce({
          transactionId: 'tx2',
          classification: 'UNKNOWN',
          confidenceScore: 0,
          reasoning: 'No rules matched this transaction',
        });

      prisma.transaction.update.mockResolvedValue({});

      const results = await service.bulkClassify(['tx1', 'tx2']);
      expect(results).toHaveLength(2);
      expect(results[0].classification).toBe('PAYROLL');
      expect(results[1].classification).toBe('UNKNOWN');
    });
  });
});
