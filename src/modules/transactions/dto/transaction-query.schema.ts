import { z } from 'zod';
import { PaginationSchema } from '../../../common/validators/pagination';
import { TransactionTypeEnum } from '../../../common/validators/transaction-type';

export const TransactionQuerySchema = z.object({
  wallet: z.string().optional(),
  type: TransactionTypeEnum.optional(),
  asset: z.string().optional(),
  from: z.string().datetime().optional(),
  to: z.string().datetime().optional(),
}).merge(PaginationSchema);

export type TransactionQueryDto = z.infer<typeof TransactionQuerySchema>;
