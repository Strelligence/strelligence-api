import { z } from 'zod';
import { ApiProperty } from '@nestjs/swagger';

export const CreateApiKeySchema = z.object({
  name: z.string().min(1).max(100),
});

export type CreateApiKeyDto = z.infer<typeof CreateApiKeySchema>;

export class CreateApiKeySwaggerDto {
  @ApiProperty({
    description: 'API key name',
    example: 'Production Server',
    minLength: 1,
    maxLength: 100,
  })
  name!: string;
}
