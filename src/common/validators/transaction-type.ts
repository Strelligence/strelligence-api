import { z } from 'zod';

export const TransactionTypeEnum = z.enum([
  'INCOME',
  'EXPENSE',
  'TRANSFER',
  'SUBSCRIPTION',
  'SAVINGS',
  'INVESTMENT',
  'PAYROLL',
  'UNKNOWN',
]);

export type TransactionType = z.infer<typeof TransactionTypeEnum>;
