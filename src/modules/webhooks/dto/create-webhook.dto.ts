import { z } from 'zod';
import { ApiProperty } from '@nestjs/swagger';

export const CreateWebhookSchema = z.object({
  url: z.string().url(),
  events: z.array(z.string()).min(1),
});

export type CreateWebhookDto = z.infer<typeof CreateWebhookSchema>;

export class CreateWebhookSwaggerDto {
  @ApiProperty({
    description: 'Webhook endpoint URL',
    example: 'https://example.com/webhook',
  })
  url!: string;

  @ApiProperty({
    description: 'Events to subscribe to',
    example: ['transaction.ingested', 'classification.completed'],
    type: [String],
  })
  events!: string[];
}
