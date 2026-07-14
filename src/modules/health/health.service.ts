import { Injectable } from '@nestjs/common';
import { DatabaseHealthCheck } from './checks/database-health.check';
import { RedisHealthCheck } from './checks/redis-health.check';
import { StellarHealthCheck } from './checks/stellar-health.check';

export interface HealthStatus {
  status: 'healthy' | 'degraded' | 'unhealthy';
  checks: {
    database: { status: string; latency: number; error?: string };
    redis: { status: string; latency: number; error?: string };
    stellar: { status: string; latency: number; error?: string };
  };
  timestamp: string;
}

@Injectable()
export class HealthService {
  constructor(
    private readonly databaseHealth: DatabaseHealthCheck,
    private readonly redisHealth: RedisHealthCheck,
    private readonly stellarHealth: StellarHealthCheck,
  ) {}

  async check(): Promise<HealthStatus> {
    const [database, redis, stellar] = await Promise.all([
      this.databaseHealth.check(),
      this.redisHealth.check(),
      this.stellarHealth.check(),
    ]);

    const allUp =
      database.status === 'up' &&
      redis.status === 'up' &&
      stellar.status === 'up';
    const allDown =
      database.status === 'down' &&
      redis.status === 'down' &&
      stellar.status === 'down';

    return {
      status: allUp ? 'healthy' : allDown ? 'unhealthy' : 'degraded',
      checks: {
        database,
        redis,
        stellar,
      },
      timestamp: new Date().toISOString(),
    };
  }
}
