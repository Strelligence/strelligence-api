import { z } from 'zod';

export const RegisterWalletSchema = z.object({
  address: z.string().min(56).max(56),
});

export type RegisterWalletDto = z.infer<typeof RegisterWalletSchema>;
