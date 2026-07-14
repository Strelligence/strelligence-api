import { Module } from '@nestjs/common';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { DatabaseHealthCheck } from './checks/database-health.check';
import { RedisHealthCheck } from './checks/redis-health.check';
import { StellarHealthCheck } from './checks/stellar-health.check';

@Module({
  controllers: [HealthController],
  providers: [
    HealthService,
    DatabaseHealthCheck,
    RedisHealthCheck,
    StellarHealthCheck,
  ],
})
export class HealthModule {}
