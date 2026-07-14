import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthCheckResult } from './database-health.check';

@Injectable()
export class RedisHealthCheck {
  private readonly logger = new Logger(RedisHealthCheck.name);

  constructor(private readonly configService: ConfigService) {}

  async check(): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      const { default: IORedis } = await import('ioredis');
      const host = this.configService.get('REDIS_HOST', 'localhost');
      const port = this.configService.get('REDIS_PORT', 6379);

      const client = new IORedis({ host, port, connectTimeout: 3000 });
      const pong = await client.ping();
      await client.quit();

      return {
        status: pong === 'PONG' ? 'up' : 'down',
        latency: Date.now() - start,
      };
    } catch (error) {
      this.logger.error(
        `Redis health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      return {
        status: 'down',
        latency: Date.now() - start,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
