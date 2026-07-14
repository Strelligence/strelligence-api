import { z } from 'zod';

export const StellarAddressSchema = z
  .string()
  .length(56, 'Stellar address must be exactly 56 characters')
  .regex(/^G[A-Z0-9]{55}$/, 'Stellar address must start with G and contain only uppercase letters and numbers');

export type StellarAddress = z.infer<typeof StellarAddressSchema>;
