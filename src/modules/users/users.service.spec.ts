import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('UsersService', () => {
  let service: UsersService;
  let prisma: {
    user: { findUnique: jest.Mock; create: jest.Mock; update: jest.Mock };
  };

  beforeEach(async () => {
    prisma = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('findByWalletAddress', () => {
    it('should return a user if found', async () => {
      const mockUser = { id: '1', walletAddress: 'GABC...', email: null };
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findByWalletAddress('GABC...');
      expect(result).toEqual(mockUser);
      expect(prisma.user.findUnique).toHaveBeenCalledWith({
        where: { walletAddress: 'GABC...' },
      });
    });

    it('should return null if not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      const result = await service.findByWalletAddress('GXYZ...');
      expect(result).toBeNull();
    });
  });

  describe('createWalletUser', () => {
    it('should create a new user', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      const mockUser = { id: '1', walletAddress: 'GABC...', email: null };
      prisma.user.create.mockResolvedValue(mockUser);

      const result = await service.createWalletUser({
        walletAddress: 'GABC...',
      });
      expect(result).toEqual(mockUser);
    });

    it('should throw ConflictException if user exists', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: '1',
        walletAddress: 'GABC...',
      });
      await expect(
        service.createWalletUser({ walletAddress: 'GABC...' }),
      ).rejects.toThrow('User with this wallet address already exists');
    });
  });

  describe('updateEmail', () => {
    it('should update user email', async () => {
      prisma.user.findUnique.mockResolvedValue({
        id: '1',
        walletAddress: 'GABC...',
      });
      prisma.user.update.mockResolvedValue({
        id: '1',
        walletAddress: 'GABC...',
        email: 'test@example.com',
      });

      const result = await service.updateEmail('1', 'test@example.com');
      expect(result.email).toBe('test@example.com');
    });

    it('should throw NotFoundException if user not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      await expect(
        service.updateEmail('1', 'test@example.com'),
      ).rejects.toThrow('User not found');
    });
  });

  describe('findOrCreateUser', () => {
    it('should return existing user if found', async () => {
      const mockUser = { id: '1', walletAddress: 'GABC...' };
      prisma.user.findUnique.mockResolvedValue(mockUser);

      const result = await service.findOrCreateUser({
        walletAddress: 'GABC...',
      });
      expect(result).toEqual(mockUser);
    });

    it('should create user if not found', async () => {
      prisma.user.findUnique.mockResolvedValue(null);
      const mockUser = { id: '2', walletAddress: 'GXYZ...' };
      prisma.user.create.mockResolvedValue(mockUser);

      const result = await service.findOrCreateUser({
        walletAddress: 'GXYZ...',
      });
      expect(result).toEqual(mockUser);
    });
  });
});
