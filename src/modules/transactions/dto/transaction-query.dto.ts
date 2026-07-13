import { z } from 'zod';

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
