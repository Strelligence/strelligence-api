import { z } from 'zod';
import { ApiPropertyOptional } from '@nestjs/swagger';

export const CashflowQuerySchema = z.object({
  period: z.enum(['day', 'week', 'month', 'year']).default('month'),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  granularity: z.enum(['daily', 'weekly', 'monthly']).default('daily'),
  currentStart: z.string().datetime().optional(),
  currentEnd: z.string().datetime().optional(),
  previousStart: z.string().datetime().optional(),
  previousEnd: z.string().datetime().optional(),
});

export type CashflowQueryDto = z.infer<typeof CashflowQuerySchema>;

export class CashflowQuerySwaggerDto {
  @ApiPropertyOptional({
    description: 'Time period',
    enum: ['day', 'week', 'month', 'year'],
    default: 'month',
  })
  period?: string;

  @ApiPropertyOptional({ description: 'Start date (ISO 8601)' })
  startDate?: string;

  @ApiPropertyOptional({ description: 'End date (ISO 8601)' })
  endDate?: string;

  @ApiPropertyOptional({
    description: 'Timeline granularity',
    enum: ['daily', 'weekly', 'monthly'],
    default: 'daily',
  })
  granularity?: string;

  @ApiPropertyOptional({ description: 'Comparison current period start (ISO 8601)' })
  currentStart?: string;

  @ApiPropertyOptional({ description: 'Comparison current period end (ISO 8601)' })
  currentEnd?: string;

  @ApiPropertyOptional({ description: 'Comparison previous period start (ISO 8601)' })
  previousStart?: string;

  @ApiPropertyOptional({ description: 'Comparison previous period end (ISO 8601)' })
  previousEnd?: string;
}
