import { z } from 'zod';
import { StellarAddressSchema } from '../../../common/validators/stellar-address';

export const ConnectWalletSchema = z.object({
  walletAddress: StellarAddressSchema,
  email: z.string().email('Invalid email format').optional(),
});

export type ConnectWalletDto = z.infer<typeof ConnectWalletSchema>;
