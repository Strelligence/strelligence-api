import { PaginationSchema } from './pagination';

describe('PaginationSchema', () => {
  it('should use default values when not provided', () => {
    const result = PaginationSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(1);
      expect(result.data.limit).toBe(20);
    }
  });

  it('should accept valid pagination params', () => {
    const result = PaginationSchema.safeParse({ page: 2, limit: 50 });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.page).toBe(2);
      expect(result.data.limit).toBe(50);
    }
  });

  it('should reject negative page', () => {
    const result = PaginationSchema.safeParse({ page: -1 });
    expect(result.success).toBe(false);
  });

  it('should reject limit over 100', () => {
    const result = PaginationSchema.safeParse({ limit: 101 });
    expect(result.success).toBe(false);
  });

  it('should accept cursor', () => {
    const result = PaginationSchema.safeParse({ cursor: '2024-01-01T00:00:00Z' });
    expect(result.success).toBe(true);
  });
});
