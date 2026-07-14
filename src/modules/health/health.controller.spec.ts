import { Test, TestingModule } from '@nestjs/testing';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';

describe('HealthController', () => {
  let controller: HealthController;
  let service: HealthService;

  const mockHealthService = {
    check: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [HealthController],
      providers: [
        { provide: HealthService, useValue: mockHealthService },
      ],
    }).compile();

    controller = module.get<HealthController>(HealthController);
    service = module.get<HealthService>(HealthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getHealth', () => {
    it('should return healthy status when all checks pass', async () => {
      const healthyStatus = {
        status: 'healthy' as const,
        checks: {
          database: { status: 'up', latency: 10 },
          redis: { status: 'up', latency: 5 },
          stellar: { status: 'up', latency: 100 },
        },
        timestamp: new Date().toISOString(),
      };
      mockHealthService.check.mockResolvedValue(healthyStatus);

      const result = await controller.getHealth();

      expect(result.status).toBe('healthy');
      expect(result.checks.database.status).toBe('up');
      expect(result.checks.redis.status).toBe('up');
      expect(result.checks.stellar.status).toBe('up');
    });

    it('should throw ServiceUnavailableException when unhealthy', async () => {
      const unhealthyStatus = {
        status: 'unhealthy' as const,
        checks: {
          database: { status: 'down', latency: 10, error: 'Connection refused' },
          redis: { status: 'up', latency: 5 },
          stellar: { status: 'up', latency: 100 },
        },
        timestamp: new Date().toISOString(),
      };
      mockHealthService.check.mockResolvedValue(unhealthyStatus);

      await expect(controller.getHealth()).rejects.toThrow();
    });

    it('should return degraded status when some checks fail', async () => {
      const degradedStatus = {
        status: 'degraded' as const,
        checks: {
          database: { status: 'up', latency: 10 },
          redis: { status: 'down', latency: 5, error: 'Timeout' },
          stellar: { status: 'up', latency: 100 },
        },
        timestamp: new Date().toISOString(),
      };
      mockHealthService.check.mockResolvedValue(degradedStatus);

      const result = await controller.getHealth();

      expect(result.status).toBe('degraded');
    });
  });
});
