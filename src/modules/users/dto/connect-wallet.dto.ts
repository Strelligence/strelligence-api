import { z } from 'zod';

export const ConnectWalletSchema = z.object({
  walletAddress: z.string().min(56).max(56),
  email: z.string().email().optional(),
});

export type ConnectWalletDto = z.infer<typeof ConnectWalletSchema>;
