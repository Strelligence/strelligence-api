import { WebhookStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class WebhookResponseDto {
  @ApiProperty({ description: 'Webhook ID' })
  id!: string;

  @ApiProperty({ description: 'User ID' })
  userId!: string;

  @ApiProperty({ description: 'Webhook endpoint URL' })
  url!: string;

  @ApiProperty({ description: 'Webhook secret for signature verification' })
  secret!: string;

  @ApiProperty({ description: 'Subscribed events', type: [String] })
  events!: string[];

  @ApiProperty({
    description: 'Webhook status',
    enum: WebhookStatus,
    example: WebhookStatus.ACTIVE,
  })
  status!: WebhookStatus;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;
}

export class WebhookDeliveryLogDto {
  @ApiProperty({ description: 'Delivery log ID' })
  id!: string;

  @ApiProperty({ description: 'Webhook ID' })
  webhookId!: string;

  @ApiProperty({ description: 'Event type' })
  eventType!: string;

  @ApiProperty({ description: 'Delivery status', example: 'success' })
  status!: 'success' | 'failed';

  @ApiProperty({ description: 'HTTP status code', nullable: true })
  statusCode!: number | null;

  @ApiProperty({ description: 'Response body', nullable: true })
  response!: string | null;

  @ApiProperty({ description: 'Number of delivery attempts' })
  attempts!: number;

  @ApiProperty({ description: 'Delivery timestamp' })
  createdAt!: Date;
}
