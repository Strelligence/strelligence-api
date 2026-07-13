import { z } from 'zod';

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
