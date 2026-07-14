import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export interface HealthCheckResult {
  status: 'up' | 'down';
  latency: number;
  error?: string;
}

@Injectable()
export class DatabaseHealthCheck {
  private readonly logger = new Logger(DatabaseHealthCheck.name);

  constructor(private readonly prisma: PrismaService) {}

  async check(): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      await this.prisma.user.findFirst({ take: 1 });
      return {
        status: 'up',
        latency: Date.now() - start,
      };
    } catch (error) {
      this.logger.error(
        `Database health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      return {
        status: 'down',
        latency: Date.now() - start,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
