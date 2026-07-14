import { WebhookStatus } from '@prisma/client';

export interface WebhookResponseDto {
  id: string;
  userId: string;
  url: string;
  secret: string;
  events: string[];
  status: WebhookStatus;
  createdAt: Date;
}

export interface WebhookDeliveryLogDto {
  id: string;
  webhookId: string;
  eventType: string;
  status: 'success' | 'failed';
  statusCode: number | null;
  response: string | null;
  attempts: number;
  createdAt: Date;
}
