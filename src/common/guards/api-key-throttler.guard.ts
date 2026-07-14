import { Injectable } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';

@Injectable()
export class ApiKeyThrottlerGuard extends ThrottlerGuard {
  protected async getTracker(req: Record<string, unknown>): Promise<string> {
    const apiKey = req.headers?.['x-api-key'] as string;
    if (apiKey) {
      return `api-key:${apiKey}`;
    }
    return super.getTracker(req);
  }

  protected getRequestLimit(): number {
    return 1000;
  }

  protected getRequestTtl(): number {
    return 60000;
  }
}
