import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { WebhookStatus } from '@prisma/client';
import { WebhookResponseDto } from './dto/webhook-response.dto';
import * as crypto from 'crypto';

@Injectable()
export class WebhooksService {
  constructor(private readonly prisma: PrismaService) {}

  async createWebhook(
    userId: string,
    url: string,
    events: string[],
  ): Promise<WebhookResponseDto> {
    const secret = crypto.randomBytes(32).toString('hex');

    const webhook = await this.prisma.webhook.create({
      data: {
        userId,
        url,
        secret,
        events,
      },
    });

    return this.mapToDto(webhook);
  }

  async listWebhooks(userId: string): Promise<WebhookResponseDto[]> {
    const webhooks = await this.prisma.webhook.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return webhooks.map((w) => this.mapToDto(w));
  }

  async deleteWebhook(
    webhookId: string,
    userId: string,
  ): Promise<void> {
    const webhook = await this.prisma.webhook.findUnique({
      where: { id: webhookId },
    });

    if (!webhook) {
      throw new NotFoundException('Webhook not found');
    }

    if (webhook.userId !== userId) {
      throw new ForbiddenException('Only webhook owner can delete');
    }

    await this.prisma.webhook.delete({
      where: { id: webhookId },
    });
  }

  async toggleWebhook(
    webhookId: string,
    userId: string,
  ): Promise<WebhookResponseDto> {
    const webhook = await this.prisma.webhook.findUnique({
      where: { id: webhookId },
    });

    if (!webhook) {
      throw new NotFoundException('Webhook not found');
    }

    if (webhook.userId !== userId) {
      throw new ForbiddenException('Only webhook owner can toggle');
    }

    const newStatus =
      webhook.status === WebhookStatus.ACTIVE
        ? WebhookStatus.DISABLED
        : WebhookStatus.ACTIVE;

    const updated = await this.prisma.webhook.update({
      where: { id: webhookId },
      data: { status: newStatus },
    });

    return this.mapToDto(updated);
  }

  async triggerEvent(
    eventType: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const webhooks = await this.prisma.webhook.findMany({
      where: {
        status: WebhookStatus.ACTIVE,
        events: { has: eventType },
      },
    });

    for (const webhook of webhooks) {
      await this.deliverWebhook(webhook, eventType, payload);
    }
  }

  private async deliverWebhook(
    webhook: {
      id: string;
      url: string;
      secret: string;
    },
    eventType: string,
    payload: Record<string, unknown>,
  ): Promise<void> {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const body = JSON.stringify(payload);
    const signature = this.generateSignature(webhook.secret, timestamp, body);

    const maxAttempts = 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const response = await fetch(webhook.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-Strelligence-Signature': signature,
            'X-Strelligence-Event': eventType,
            'X-Strelligence-Timestamp': timestamp,
          },
          body,
        });

        if (response.ok) {
          return;
        }

        lastError = new Error(`HTTP ${response.status}`);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
      }

      if (attempt < maxAttempts) {
        await new Promise((resolve) =>
          setTimeout(resolve, Math.pow(2, attempt) * 1000),
        );
      }
    }

    throw lastError || new Error('Delivery failed');
  }

  generateSignature(
    secret: string,
    timestamp: string,
    body: string,
  ): string {
    const payload = `${timestamp}.${body}`;
    return crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
  }

  private mapToDto(webhook: {
    id: string;
    userId: string;
    url: string;
    secret: string;
    events: string[];
    status: WebhookStatus;
    createdAt: Date;
  }): WebhookResponseDto {
    return {
      id: webhook.id,
      userId: webhook.userId,
      url: webhook.url,
      secret: webhook.secret,
      events: webhook.events,
      status: webhook.status,
      createdAt: webhook.createdAt,
    };
  }
}
