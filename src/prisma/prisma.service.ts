import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

@Injectable()
export class PrismaService implements OnModuleInit, OnModuleDestroy {
  private readonly client: PrismaClient;

  constructor() {
    const adapter = new PrismaPg(
      process.env.DATABASE_URL || 'postgresql://localhost:5432/strelligence',
    );
    this.client = new PrismaClient({ adapter });
  }

  get user() {
    return this.client.user;
  }

  get wallet() {
    return this.client.wallet;
  }

  get transaction() {
    return this.client.transaction;
  }

  get transactionClassification() {
    return this.client.transactionClassification;
  }

  get apiKey() {
    return this.client.apiKey;
  }

  get webhook() {
    return this.client.webhook;
  }

  get recurringPattern() {
    return this.client.recurringPattern;
  }

  get financialInsight() {
    return this.client.financialInsight;
  }

  async onModuleInit() {
    await this.client.$connect();
  }

  async onModuleDestroy() {
    await this.client.$disconnect();
  }
}
