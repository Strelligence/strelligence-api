import { Test, TestingModule } from '@nestjs/testing';
import { ApiKeysService } from './api-keys.service';
import { PrismaService } from '../../prisma/prisma.service';
import { ApiKeyStatus } from '@prisma/client';
import {
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';

describe('ApiKeysService', () => {
  let service: ApiKeysService;
  let prisma: {
    apiKey: {
      create: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
    };
  };

  const TEST_KEY_PREFIX = 'test_';

  beforeEach(async () => {
    process.env.API_KEY_PREFIX = TEST_KEY_PREFIX;

    prisma = {
      apiKey: {
        create: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [ApiKeysService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<ApiKeysService>(ApiKeysService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generateKey', () => {
    it('should generate an API key with configured prefix', async () => {
      const mockKey = {
        id: '1',
        name: 'test-key',
        key: `${TEST_KEY_PREFIX}abcdef1234567890abcdef1234567890abcdef1234567890`,
        status: ApiKeyStatus.ACTIVE,
        createdAt: new Date(),
      };
      prisma.apiKey.create.mockResolvedValue(mockKey);

      const result = await service.generateKey('user-1', 'test-key');

      expect(result.key).toMatch(new RegExp(`^${TEST_KEY_PREFIX}`));
      expect(result.name).toBe('test-key');
      expect(result.status).toBe(ApiKeyStatus.ACTIVE);
      expect(prisma.apiKey.create).toHaveBeenCalledWith({
        data: {
          userId: 'user-1',
          name: 'test-key',
          key: expect.stringMatching(new RegExp(`^${TEST_KEY_PREFIX}`)),
          status: ApiKeyStatus.ACTIVE,
        },
      });
    });
  });

  describe('listKeys', () => {
    it('should return masked keys', async () => {
      const mockKeys = [
        {
          id: '1',
          name: 'key-1',
          key: `${TEST_KEY_PREFIX}abcdefghijklmnopqrst1234567890`,
          status: ApiKeyStatus.ACTIVE,
          lastUsedAt: null,
          createdAt: new Date(),
        },
      ];
      prisma.apiKey.findMany.mockResolvedValue(mockKeys);

      const result = await service.listKeys('user-1');

      expect(result[0].key).toContain('**');
      expect(result[0].key).not.toBe(mockKeys[0].key);
    });
  });

  describe('revokeKey', () => {
    it('should revoke an API key', async () => {
      const mockKey = {
        id: '1',
        userId: 'user-1',
        status: ApiKeyStatus.ACTIVE,
      };
      prisma.apiKey.findUnique.mockResolvedValue(mockKey);
      prisma.apiKey.update.mockResolvedValue({});

      await service.revokeKey('1', 'user-1');

      expect(prisma.apiKey.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { status: ApiKeyStatus.REVOKED },
      });
    });

    it('should throw NotFoundException if key not found', async () => {
      prisma.apiKey.findUnique.mockResolvedValue(null);

      await expect(service.revokeKey('1', 'user-1')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should throw ForbiddenException if not owner', async () => {
      const mockKey = {
        id: '1',
        userId: 'user-2',
        status: ApiKeyStatus.ACTIVE,
      };
      prisma.apiKey.findUnique.mockResolvedValue(mockKey);

      await expect(service.revokeKey('1', 'user-1')).rejects.toThrow(
        ForbiddenException,
      );
    });
  });

  describe('validateKey', () => {
    it('should validate an active key and update lastUsedAt', async () => {
      const mockKey = {
        id: '1',
        userId: 'user-1',
        key: `${TEST_KEY_PREFIX}testkey123`,
        status: ApiKeyStatus.ACTIVE,
      };
      prisma.apiKey.findUnique.mockResolvedValue(mockKey);
      prisma.apiKey.update.mockResolvedValue({});

      const result = await service.validateKey(`${TEST_KEY_PREFIX}testkey123`);

      expect(result.userId).toBe('user-1');
      expect(result.keyId).toBe('1');
      expect(prisma.apiKey.update).toHaveBeenCalledWith({
        where: { id: '1' },
        data: { lastUsedAt: expect.any(Date) },
      });
    });

    it('should throw UnauthorizedException for invalid key', async () => {
      prisma.apiKey.findUnique.mockResolvedValue(null);

      await expect(service.validateKey('invalid')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('should throw UnauthorizedException for revoked key', async () => {
      const mockKey = {
        id: '1',
        userId: 'user-1',
        key: `${TEST_KEY_PREFIX}testkey123`,
        status: ApiKeyStatus.REVOKED,
      };
      prisma.apiKey.findUnique.mockResolvedValue(mockKey);

      await expect(
        service.validateKey(`${TEST_KEY_PREFIX}testkey123`),
      ).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('getKeyStats', () => {
    it('should return key stats', async () => {
      const mockKey = {
        id: '1',
        name: 'test-key',
        lastUsedAt: new Date(),
        createdAt: new Date(),
      };
      prisma.apiKey.findUnique.mockResolvedValue(mockKey);

      const result = await service.getKeyStats('1');

      expect(result.id).toBe('1');
      expect(result.name).toBe('test-key');
    });

    it('should throw NotFoundException if key not found', async () => {
      prisma.apiKey.findUnique.mockResolvedValue(null);

      await expect(service.getKeyStats('1')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});
