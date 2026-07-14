import { Controller, Get, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { HealthService, HealthStatus } from './health.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Check health of all dependencies' })
  @ApiResponse({
    status: 200,
    description: 'All systems operational',
  })
  @ApiResponse({
    status: 503,
    description: 'One or more dependencies are down',
  })
  async getHealth(): Promise<HealthStatus> {
    const status = await this.healthService.check();

    if (status.status === 'unhealthy') {
      throw new (await import('@nestjs/common')).ServiceUnavailableException(
        status,
      );
    }

    return status;
  }
}
