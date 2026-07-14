import { Test, TestingModule } from '@nestjs/testing';
import { WebhooksService } from './webhooks.service';
import { PrismaService } from '../../prisma/prisma.service';

describe('WebhooksService', () => {
  let service: WebhooksService;
  let prisma: {
    webhook: {
      findUnique: jest.Mock;
      findMany: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    prisma = {
      webhook: {
        findUnique: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [WebhooksService, { provide: PrismaService, useValue: prisma }],
    }).compile();

    service = module.get<WebhooksService>(WebhooksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createWebhook', () => {
    it('should create a webhook with auto-generated secret', async () => {
      prisma.webhook.create.mockResolvedValue({
        id: 'webhook1',
        userId: 'user1',
        url: 'https://example.com/webhook',
        secret: 'test-secret',
        events: ['transaction.created'],
        status: 'ACTIVE',
        createdAt: new Date(),
      });

      const result = await service.createWebhook(
        'user1',
        'https://example.com/webhook',
        ['transaction.created'],
      );
      expect(result.url).toBe('https://example.com/webhook');
      expect(result.secret).toBeDefined();
      expect(result.events).toEqual(['transaction.created']);
    });
  });

  describe('listWebhooks', () => {
    it('should list webhooks for a user', async () => {
      prisma.webhook.findMany.mockResolvedValue([
        {
          id: 'webhook1',
          userId: 'user1',
          url: 'https://example.com/webhook',
          secret: 'test-secret',
          events: ['transaction.created'],
          status: 'ACTIVE',
          createdAt: new Date(),
        },
      ]);

      const result = await service.listWebhooks('user1');
      expect(result).toHaveLength(1);
      expect(result[0].url).toBe('https://example.com/webhook');
    });
  });

  describe('deleteWebhook', () => {
    it('should delete a webhook', async () => {
      prisma.webhook.findUnique.mockResolvedValue({
        id: 'webhook1',
        userId: 'user1',
      });
      prisma.webhook.delete.mockResolvedValue({});

      await service.deleteWebhook('webhook1', 'user1');
      expect(prisma.webhook.delete).toHaveBeenCalledWith({
        where: { id: 'webhook1' },
      });
    });

    it('should throw ForbiddenException if not owner', async () => {
      prisma.webhook.findUnique.mockResolvedValue({
        id: 'webhook1',
        userId: 'user2',
      });
      await expect(
        service.deleteWebhook('webhook1', 'user1'),
      ).rejects.toThrow('Only webhook owner can delete');
    });
  });

  describe('toggleWebhook', () => {
    it('should toggle webhook status', async () => {
      prisma.webhook.findUnique.mockResolvedValue({
        id: 'webhook1',
        userId: 'user1',
        status: 'ACTIVE',
      });
      prisma.webhook.update.mockResolvedValue({
        id: 'webhook1',
        userId: 'user1',
        url: 'https://example.com/webhook',
        secret: 'test-secret',
        events: ['transaction.created'],
        status: 'DISABLED',
        createdAt: new Date(),
      });

      const result = await service.toggleWebhook('webhook1', 'user1');
      expect(result.status).toBe('DISABLED');
    });
  });

  describe('generateSignature', () => {
    it('should generate HMAC signature', () => {
      const signature = service.generateSignature(
        'test-secret',
        '1234567890',
        '{"test":"data"}',
      );
      expect(signature).toBeDefined();
      expect(typeof signature).toBe('string');
      expect(signature.length).toBe(64);
    });
  });
});
