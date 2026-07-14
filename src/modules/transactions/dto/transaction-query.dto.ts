import { z } from 'zod';
import { ApiPropertyOptional } from '@nestjs/swagger';

export const TransactionQuerySchema = z.object({
  wallet: z.string().optional(),
  type: z
    .enum([
      'INCOME',
      'EXPENSE',
      'TRANSFER',
      'SUBSCRIPTION',
      'SAVINGS',
      'INVESTMENT',
      'PAYROLL',
      'UNKNOWN',
    ])
    .optional(),
  asset: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(20),
  cursor: z.string().optional(),
});

export type TransactionQueryDto = z.infer<typeof TransactionQuerySchema>;

export class TransactionQuerySwaggerDto {
  @ApiPropertyOptional({ description: 'Filter by wallet address' })
  wallet?: string;

  @ApiPropertyOptional({
    description: 'Filter by transaction type',
    enum: [
      'INCOME',
      'EXPENSE',
      'TRANSFER',
      'SUBSCRIPTION',
      'SAVINGS',
      'INVESTMENT',
      'PAYROLL',
      'UNKNOWN',
    ],
  })
  type?: string;

  @ApiPropertyOptional({ description: 'Filter by asset code' })
  asset?: string;

  @ApiPropertyOptional({ description: 'Start date (ISO 8601)' })
  from?: string;

  @ApiPropertyOptional({ description: 'End date (ISO 8601)' })
  to?: string;

  @ApiPropertyOptional({ description: 'Page number', default: 1 })
  page?: number;

  @ApiPropertyOptional({ description: 'Items per page', default: 20, maximum: 100 })
  limit?: number;

  @ApiPropertyOptional({ description: 'Cursor for pagination' })
  cursor?: string;
}
