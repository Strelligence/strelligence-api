import { StellarAddressSchema } from './stellar-address';

describe('StellarAddressSchema', () => {
  it('should accept valid Stellar address', () => {
    const validAddress = 'GADE472C2JH5ZK5XQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ';
    const result = StellarAddressSchema.safeParse(validAddress);
    expect(result.success).toBe(true);
  });

  it('should reject address not starting with G', () => {
    const invalidAddress = 'XADE472C2JH5ZK5XQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ';
    const result = StellarAddressSchema.safeParse(invalidAddress);
    expect(result.success).toBe(false);
  });

  it('should reject address with wrong length', () => {
    const shortAddress = 'GADE472C2JH5ZK5X';
    const result = StellarAddressSchema.safeParse(shortAddress);
    expect(result.success).toBe(false);
  });

  it('should reject address with lowercase letters', () => {
    const lowercaseAddress = 'gade472c2jh5zk5xq3zq3zq3zq3zq3zq3zq3zq3zq3zq3zq3zq3zq';
    const result = StellarAddressSchema.safeParse(lowercaseAddress);
    expect(result.success).toBe(false);
  });
});
