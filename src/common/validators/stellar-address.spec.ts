import { StellarAddressSchema } from './stellar-address';

describe('StellarAddressSchema', () => {
  const VALID_ADDRESS = 'GBBTODKZUAP3Q5S5DFCEXP3YJXPE5YXKQ3YZVJ3YLGNP5V6K3S5ZQ3ZQ';

  it('should accept valid Stellar address', () => {
    expect(VALID_ADDRESS.length).toBe(56);
    const result = StellarAddressSchema.safeParse(VALID_ADDRESS);
    expect(result.success).toBe(true);
  });

  it('should reject address not starting with G', () => {
    const invalidAddress = 'XBBTODKZUAP3Q5S5DFCEXP3YJXPE5YXKQ3YZVJ3YLGNP5V6K3S5ZQ3ZQ';
    const result = StellarAddressSchema.safeParse(invalidAddress);
    expect(result.success).toBe(false);
  });

  it('should reject address with wrong length', () => {
    const shortAddress = 'GBBTODKZUAP3Q5S5DFCEXP3YJX';
    const result = StellarAddressSchema.safeParse(shortAddress);
    expect(result.success).toBe(false);
  });

  it('should reject address with invalid characters', () => {
    const invalidChars = 'GBBTODKZUAP3Q5S5DFCEXP3YJXPE5YXKQ3YZVJ3YLGNP5V6K3S5ZQ3Z!';
    const result = StellarAddressSchema.safeParse(invalidChars);
    expect(result.success).toBe(false);
  });
});
