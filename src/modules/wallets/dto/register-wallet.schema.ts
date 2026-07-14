import { z } from 'zod';
import { StellarAddressSchema } from '../../../common/validators/stellar-address';

export const RegisterWalletSchema = z.object({
  address: StellarAddressSchema,
});

export type RegisterWalletDto = z.infer<typeof RegisterWalletSchema>;
