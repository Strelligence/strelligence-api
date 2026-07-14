import {
  PipeTransform,
  Injectable,
  BadRequestException,
} from '@nestjs/common';
import type { ZodSchema } from 'zod';

@Injectable()
export class ZodValidationPipe implements PipeTransform {
  constructor(private schema: ZodSchema) {}

  transform(value: unknown) {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const issues = result.error.issues || [];
      const errors = issues.map(
        (e) => `${e.path?.join('.') || 'root'}: ${e.message}`,
      );
      throw new BadRequestException(
        errors.length > 0
          ? `Validation failed: ${errors.join(', ')}`
          : 'Validation failed',
      );
    }
    return result.data;
  }
}
