import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { WalletsModule } from './modules/wallets/wallets.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { ClassificationModule } from './modules/classification/classification.module';
import { RecurringDetectionModule } from './modules/recurring-detection/recurring-detection.module';
import { InsightsModule } from './modules/insights/insights.module';
import { CashflowModule } from './modules/cashflow/cashflow.module';
import { WebhooksModule } from './modules/webhooks/webhooks.module';
import { ApiKeysModule } from './modules/api-keys/api-keys.module';
import { IndexerModule } from './modules/indexer/indexer.module';
import { HealthModule } from './modules/health/health.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ThrottlerModule.forRoot({
      throttlers: [
        { ttl: 60000, limit: 100 },
      ],
    }),
    PrismaModule,
    UsersModule,
    WalletsModule,
    TransactionsModule,
    ClassificationModule,
    RecurringDetectionModule,
    InsightsModule,
    CashflowModule,
    WebhooksModule,
    ApiKeysModule,
    IndexerModule,
    HealthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
