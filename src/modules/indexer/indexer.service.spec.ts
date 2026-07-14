import { Test, TestingModule } from '@nestjs/testing';
import { IndexerService } from './indexer.service';
import { PrismaService } from '../../prisma/prisma.service';
import { StellarClientService } from './stellar-client.service';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { TransactionType } from '@prisma/client';

describe('IndexerService', () => {
  let service: IndexerService;
  let prisma: {
    transaction: {
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
    };
    wallet: {
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
    };
    user: {
      findFirst: jest.Mock;
      create: jest.Mock;
    };
  };
  let stellarClient: {
    getLatestLedger: jest.Mock;
    getTransactions: jest.Mock;
    getTransactionDetails: jest.Mock;
  };
  let eventEmitter: {
    emit: jest.Mock;
  };

  beforeEach(async () => {
    prisma = {
      transaction: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
      },
      wallet: {
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
      },
      user: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
    };

    stellarClient = {
      getLatestLedger: jest.fn(),
      getTransactions: jest.fn(),
      getTransactionDetails: jest.fn(),
    };

    eventEmitter = {
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        IndexerService,
        { provide: PrismaService, useValue: prisma },
        { provide: StellarClientService, useValue: stellarClient },
        { provide: EventEmitter2, useValue: eventEmitter },
      ],
    }).compile();

    service = module.get<IndexerService>(IndexerService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('processTransaction', () => {
    it('should skip existing transactions', async () => {
      prisma.transaction.findUnique.mockResolvedValue({ id: '1' });

      await service.processTransaction('hash123');

      expect(stellarClient.getTransactionDetails).not.toHaveBeenCalled();
    });

    it('should create transaction and wallet records', async () => {
      prisma.transaction.findUnique.mockResolvedValue(null);
      stellarClient.getTransactionDetails.mockResolvedValue({
        transaction: {
          source_account: 'addr1',
          memo: 'test',
          created_at: '2024-01-01T00:00:00Z',
        },
        operations: [
          {
            type: 'payment',
            to: 'addr2',
            amount: '100',
            asset_code: 'USDC',
          },
        ],
      });
      prisma.wallet.findUnique
        .mockResolvedValueOnce(null)
        .mockResolvedValueOnce(null);
      prisma.user.findFirst.mockResolvedValue(null);
      prisma.user.create.mockResolvedValue({ id: 'user-1' });
      prisma.wallet.create
        .mockResolvedValueOnce({ id: 'wallet-1' })
        .mockResolvedValueOnce({ id: 'wallet-2' });
      prisma.transaction.create.mockResolvedValue({ id: 'tx-1' });

      await service.processTransaction('hash123');

      expect(prisma.transaction.create).toHaveBeenCalledWith({
        data: {
          hash: 'hash123',
          senderWalletId: 'wallet-1',
          receiverWalletId: 'wallet-2',
          amount: '100',
          assetCode: 'USDC',
          memo: 'test',
          rawPayload: expect.any(Object),
          transactionType: TransactionType.TRANSFER,
          timestamp: expect.any(Date),
        },
      });
      expect(eventEmitter.emit).toHaveBeenCalledWith('transaction.ingested', {
        transactionId: 'tx-1',
        transactionType: TransactionType.TRANSFER,
      });
    });
  });

  describe('getLastIndexedLedger', () => {
    it('should return null if no transactions exist', async () => {
      prisma.transaction.findFirst.mockResolvedValue(null);

      const result = await service.getLastIndexedLedger();

      expect(result).toBeNull();
    });
  });

  describe('stopIndexing', () => {
    it('should stop the indexing process', () => {
      service.stopIndexing();

      expect(service['isIndexing']).toBe(false);
    });
  });
});
