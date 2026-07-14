import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ApiKeyStatus } from '@prisma/client';
import * as crypto from 'crypto';
import {
  ApiKeyResponseDto,
  ApiKeyCreatedResponseDto,
  ApiKeyStatsDto,
} from './dto/api-key-response.dto';

@Injectable()
export class ApiKeysService {
  private readonly keyPrefix: string;

  constructor(private readonly prisma: PrismaService) {
    this.keyPrefix = process.env.API_KEY_PREFIX || 'strelligence_';
  }

  async generateKey(
    userId: string,
    name: string,
  ): Promise<ApiKeyCreatedResponseDto> {
    const randomBytes = crypto.randomBytes(24).toString('hex');
    const key = `${this.keyPrefix}${randomBytes}`;

    const apiKey = await this.prisma.apiKey.create({
      data: {
        userId,
        name,
        key,
        status: ApiKeyStatus.ACTIVE,
      },
    });

    return {
      id: apiKey.id,
      name: apiKey.name,
      key: apiKey.key,
      status: apiKey.status,
      createdAt: apiKey.createdAt,
    };
  }

  async listKeys(userId: string): Promise<ApiKeyResponseDto[]> {
    const keys = await this.prisma.apiKey.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });

    return keys.map((k) => ({
      id: k.id,
      name: k.name,
      key: this.maskKey(k.key),
      status: k.status,
      lastUsedAt: k.lastUsedAt,
      createdAt: k.createdAt,
    }));
  }

  async revokeKey(keyId: string, userId: string): Promise<void> {
    const apiKey = await this.prisma.apiKey.findUnique({
      where: { id: keyId },
    });

    if (!apiKey) {
      throw new NotFoundException('API key not found');
    }

    if (apiKey.userId !== userId) {
      throw new ForbiddenException('Only the key owner can revoke it');
    }

    await this.prisma.apiKey.update({
      where: { id: keyId },
      data: { status: ApiKeyStatus.REVOKED },
    });
  }

  async validateKey(key: string): Promise<{ userId: string; keyId: string }> {
    const apiKey = await this.prisma.apiKey.findUnique({
      where: { key },
    });

    if (!apiKey || apiKey.status !== ApiKeyStatus.ACTIVE) {
      throw new UnauthorizedException('Invalid or revoked API key');
    }

    await this.prisma.apiKey.update({
      where: { id: apiKey.id },
      data: { lastUsedAt: new Date() },
    });

    return { userId: apiKey.userId, keyId: apiKey.id };
  }

  async getKeyStats(keyId: string): Promise<ApiKeyStatsDto> {
    const apiKey = await this.prisma.apiKey.findUnique({
      where: { id: keyId },
    });

    if (!apiKey) {
      throw new NotFoundException('API key not found');
    }

    return {
      id: apiKey.id,
      name: apiKey.name,
      lastUsedAt: apiKey.lastUsedAt,
      createdAt: apiKey.createdAt,
    };
  }

  private maskKey(key: string): string {
    const prefix = key.substring(0, 12);
    const suffix = key.substring(key.length - 4);
    const masked = '*'.repeat(32);
    return `${prefix}${masked}${suffix}`;
  }
}
