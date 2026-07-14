import { z } from 'zod';

export const CreateWebhookSchema = z.object({
  url: z.string().url('Invalid URL format'),
  events: z
    .array(z.string().min(1, 'Event name cannot be empty'))
    .min(1, 'At least one event is required'),
});

export type CreateWebhookDto = z.infer<typeof CreateWebhookSchema>;
