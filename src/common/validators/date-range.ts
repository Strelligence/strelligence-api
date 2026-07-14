import { z } from 'zod';

export const DateRangeSchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});

export type DateRangeDto = z.infer<typeof DateRangeSchema>;
