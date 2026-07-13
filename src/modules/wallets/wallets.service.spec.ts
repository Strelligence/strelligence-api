import { Test, TestingModule } from '@nestjs/testing';
import { WalletsService } from './wallets.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('WalletsService', () => {
  let service: WalletsService;
  let prisma: {
    wallet: {
      findUnique: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      wallet: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [WalletsService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<WalletsService>(WalletsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('registerWallet', () => {
    it('should register a new wallet', async () => {
      prisma.wallet.findUnique.mockResolvedValue(null);
      const mockWallet = { id: '1', address: 'GABC...', userId: 'user1' };
      prisma.wallet.create.mockResolvedValue(mockWallet);

      const result = await service.registerWallet('user1', 'GABC...');
      expect(result).toEqual(mockWallet);
    });

    it('should throw ConflictException if wallet exists', async () => {
      prisma.wallet.findUnique.mockResolvedValue({
        id: '1',
        address: 'GABC...',
      });
      await expect(service.registerWallet('user1', 'GABC...')).rejects.toThrow(
        'Wallet address already registered',
      );
    });
  });

  describe('getWalletsByUser', () => {
    it('should return wallets for a user', async () => {
      const mockWallets = [
        { id: '1', address: 'GABC...', userId: 'user1' },
        { id: '2', address: 'GXYZ...', userId: 'user1' },
      ];
      prisma.wallet.findMany.mockResolvedValue(mockWallets);

      const result = await service.getWalletsByUser('user1');
      expect(result).toEqual(mockWallets);
      expect(prisma.wallet.findMany).toHaveBeenCalledWith({
        where: { userId: 'user1' },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('removeWallet', () => {
    it('should remove a wallet', async () => {
      prisma.wallet.findUnique.mockResolvedValue({ id: '1', userId: 'user1' });
      prisma.wallet.delete.mockResolvedValue({});

      await service.removeWallet('1', 'user1');
      expect(prisma.wallet.delete).toHaveBeenCalledWith({ where: { id: '1' } });
    });

    it('should throw ForbiddenException if not owner', async () => {
      prisma.wallet.findUnique.mockResolvedValue({ id: '1', userId: 'user2' });
      await expect(service.removeWallet('1', 'user1')).rejects.toThrow(
        'Only wallet owner can remove a wallet link',
      );
    });

    it('should throw NotFoundException if wallet not found', async () => {
      prisma.wallet.findUnique.mockResolvedValue(null);
      await expect(service.removeWallet('1', 'user1')).rejects.toThrow(
        'Wallet not found',
      );
    });
  });
});
