import { DateRangeSchema } from './date-range';

describe('DateRangeSchema', () => {
  it('should accept valid date range', () => {
    const result = DateRangeSchema.safeParse({
      startDate: '2024-01-01T00:00:00Z',
      endDate: '2024-12-31T23:59:59Z',
    });
    expect(result.success).toBe(true);
  });

  it('should accept empty object', () => {
    const result = DateRangeSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it('should accept only startDate', () => {
    const result = DateRangeSchema.safeParse({
      startDate: '2024-01-01T00:00:00Z',
    });
    expect(result.success).toBe(true);
  });

  it('should reject invalid date format', () => {
    const result = DateRangeSchema.safeParse({
      startDate: 'not-a-date',
    });
    expect(result.success).toBe(false);
  });
});
