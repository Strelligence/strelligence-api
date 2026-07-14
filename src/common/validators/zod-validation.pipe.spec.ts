import { ZodValidationPipe } from './zod-validation.pipe';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';

describe('ZodValidationPipe', () => {
  const schema = z.object({
    name: z.string().min(1),
    age: z.number().positive(),
  });

  it('should transform valid data', () => {
    const pipe = new ZodValidationPipe(schema);
    const result = pipe.transform({ name: 'John', age: 25 });
    expect(result).toEqual({ name: 'John', age: 25 });
  });

  it('should throw BadRequestException for invalid data', () => {
    const pipe = new ZodValidationPipe(schema);
    expect(() => pipe.transform({ name: '', age: -1 })).toThrow(
      BadRequestException,
    );
  });

  it('should include validation errors in exception message', () => {
    const pipe = new ZodValidationPipe(schema);
    try {
      pipe.transform({ name: '', age: -1 });
    } catch (e) {
      expect(e).toBeInstanceOf(BadRequestException);
      const exception = e as BadRequestException;
      expect(exception.message).toContain('Validation failed');
    }
  });
});
