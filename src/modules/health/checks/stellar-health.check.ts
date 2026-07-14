import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HealthCheckResult } from './database-health.check';

@Injectable()
export class StellarHealthCheck {
  private readonly logger = new Logger(StellarHealthCheck.name);

  constructor(private readonly configService: ConfigService) {}

  async check(): Promise<HealthCheckResult> {
    const start = Date.now();
    try {
      const horizonUrl =
        this.configService.get('STELLAR_HORIZON_URL') ||
        'https://horizon.stellar.org';

      const response = await fetch(`${horizonUrl}/ledgers?order=desc&limit=1`, {
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        return {
          status: 'down',
          latency: Date.now() - start,
          error: `HTTP ${response.status}`,
        };
      }

      return {
        status: 'up',
        latency: Date.now() - start,
      };
    } catch (error) {
      this.logger.error(
        `Stellar health check failed: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      return {
        status: 'down',
        latency: Date.now() - start,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }
}
