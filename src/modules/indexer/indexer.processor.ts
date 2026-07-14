import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Queue, Worker, Job } from 'bullmq';
import { ConfigService } from '@nestjs/config';
import { ClassificationService } from '../classification/classification.service';

@Injectable()
export class IndexerProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(IndexerProcessor.name);
  private queue: Queue;
  private worker: Worker;

  constructor(
    private readonly configService: ConfigService,
    private readonly classificationService: ClassificationService,
  ) {}

  onModuleInit() {
    const connection = {
      host: this.configService.get('REDIS_HOST', 'localhost'),
      port: this.configService.get('REDIS_PORT', 6379),
    };

    this.queue = new Queue('classification', { connection });

    this.worker = new Worker(
      'classification',
      async (job: Job<{ transactionId: string; transactionType: string }>) => {
        this.logger.log(
          `Processing classification job for transaction ${job.data.transactionId}`,
        );

        try {
          await this.classificationService.classifyTransaction(
            job.data.transactionId,
          );
          this.logger.log(
            `Classification completed for transaction ${job.data.transactionId}`,
          );
        } catch (error) {
          this.logger.error(
            `Classification failed for transaction ${job.data.transactionId}: ${error instanceof Error ? error.message : 'Unknown error'}`,
          );
          throw error;
        }
      },
      { connection, concurrency: 5 },
    );

    this.worker.on('failed', (job, err) => {
      this.logger.error(
        `Job ${job?.id} failed: ${err.message}`,
      );
    });

    this.worker.on('completed', (job) => {
      this.logger.log(`Job ${job.id} completed`);
    });
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.close();
    }
    if (this.queue) {
      await this.queue.close();
    }
  }

  async addClassificationJob(
    transactionId: string,
    transactionType: string,
  ): Promise<void> {
    await this.queue.add(
      'classify',
      { transactionId, transactionType },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 2000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      },
    );
  }
}
