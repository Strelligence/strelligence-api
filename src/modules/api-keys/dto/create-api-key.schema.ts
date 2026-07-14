import { z } from 'zod';

export const CreateApiKeySchema = z.object({
  name: z
    .string()
    .min(1, 'API key name is required')
    .max(100, 'API key name must be at most 100 characters'),
});

export type CreateApiKeyDto = z.infer<typeof CreateApiKeySchema>;
