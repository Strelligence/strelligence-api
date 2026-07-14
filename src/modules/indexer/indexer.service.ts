import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { StellarClientService } from './stellar-client.service';
import { TransactionType } from '@prisma/client';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class IndexerService {
  private readonly logger = new Logger(IndexerService.name);
  private isIndexing = false;
  private pollingInterval: ReturnType<typeof setInterval> | null = null;
  private lastIndexedLedger: number | null = null;

  constructor(
    private readonly prisma: PrismaService,
    private readonly stellarClient: StellarClientService,
    private readonly eventEmitter: EventEmitter2,
  ) {}

  async startIndexing(intervalMs: number = 30000): Promise<void> {
    if (this.isIndexing) {
      this.logger.warn('Indexing already in progress');
      return;
    }

    this.isIndexing = true;
    this.lastIndexedLedger = await this.getLastIndexedLedger();
    this.logger.log(`Starting indexer with ${intervalMs}ms interval`);

    this.pollingInterval = setInterval(() => {
      void (async () => {
        try {
          const latest = await this.stellarClient.getLatestLedger();

          if (this.lastIndexedLedger && this.lastIndexedLedger >= latest) {
            return;
          }

          const startLedger = this.lastIndexedLedger
            ? this.lastIndexedLedger + 1
            : latest;
          await this.processLedger(startLedger);
        } catch (error) {
          this.logger.error(
            `Indexing error: ${error instanceof Error ? error.message : 'Unknown error'}`,
          );
        }
      })();
    }, intervalMs);
  }

  stopIndexing(): void {
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }
    this.isIndexing = false;
    this.logger.log('Indexer stopped');
  }

  async processLedger(ledgerSequence: number): Promise<void> {
    this.logger.log(`Processing ledger ${ledgerSequence}`);

    const transactions =
      await this.stellarClient.getTransactions(ledgerSequence);

    for (const tx of transactions) {
      try {
        await this.processTransaction(tx.hash);
      } catch (error) {
        this.logger.error(
          `Failed to process transaction ${tx.hash}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
      }
    }

    this.lastIndexedLedger = ledgerSequence;
  }

  async processTransaction(txHash: string): Promise<void> {
    const existing = await this.prisma.transaction.findUnique({
      where: { hash: txHash },
    });

    if (existing) {
      return;
    }

    const { transaction, operations } =
      await this.stellarClient.getTransactionDetails(txHash);

    const senderAddress = transaction.source_account;
    const receiverAddress = this.extractReceiverAddress(operations);

    const senderWallet = senderAddress
      ? await this.findOrCreateWallet(senderAddress)
      : null;
    const receiverWallet = receiverAddress
      ? await this.findOrCreateWallet(receiverAddress)
      : null;

    const amount = this.extractAmount(operations);
    const assetCode = this.extractAssetCode(operations);
    const memo = transaction.memo || null;
    const txType = this.mapOperationType(operations);

    const created = await this.prisma.transaction.create({
      data: {
        hash: txHash,
        senderWalletId: senderWallet?.id || null,
        receiverWalletId: receiverWallet?.id || null,
        amount: amount.toString(),
        assetCode,
        memo,
        rawPayload: transaction as unknown as Record<string, unknown>,
        transactionType: txType,
        timestamp: new Date(transaction.created_at),
      },
    });

    this.eventEmitter.emit('transaction.ingested', {
      transactionId: created.id,
      transactionType: txType,
    });
  }

  async getLastIndexedLedger(): Promise<number | null> {
    if (this.lastIndexedLedger !== null) {
      return this.lastIndexedLedger;
    }

    const lastTx = await this.prisma.transaction.findFirst({
      orderBy: { timestamp: 'desc' },
      select: { rawPayload: true },
    });

    if (!lastTx) {
      return null;
    }

    const payload = lastTx.rawPayload as Record<string, unknown>;
    const ledger = payload.ledger;

    if (typeof ledger === 'number') {
      this.lastIndexedLedger = ledger;
      return ledger;
    }

    return null;
  }

  async backfill(startLedger: number, endLedger: number): Promise<void> {
    this.logger.log(`Backfilling ledgers ${startLedger} to ${endLedger}`);

    for (let seq = startLedger; seq <= endLedger; seq++) {
      try {
        await this.processLedger(seq);
      } catch (error) {
        this.logger.error(
          `Failed to process ledger ${seq}: ${error instanceof Error ? error.message : 'Unknown error'}`,
        );
      }
    }
  }

  private async findOrCreateWallet(address: string) {
    const existing = await this.prisma.wallet.findUnique({
      where: { address },
    });

    if (existing) {
      return existing;
    }

    const user = await this.prisma.user.findFirst({
      where: { walletAddress: address },
    });

    if (user) {
      return this.prisma.wallet.create({
        data: { address, userId: user.id },
      });
    }

    const tempUser = await this.prisma.user.create({
      data: { walletAddress: address },
    });

    return this.prisma.wallet.create({
      data: { address, userId: tempUser.id },
    });
  }

  private extractReceiverAddress(
    operations: Array<{
      type: string;
      to?: string;
      destination?: string;
    }>,
  ): string | null {
    for (const op of operations) {
      if (op.to) return op.to;
      if (op.destination) return op.destination;
    }
    return null;
  }

  private extractAmount(
    operations: Array<{
      type: string;
      amount?: string;
      starting_balance?: string;
    }>,
  ): number {
    for (const op of operations) {
      if (op.amount) return parseFloat(op.amount);
      if (op.starting_balance) return parseFloat(op.starting_balance);
    }
    return 0;
  }

  private extractAssetCode(
    operations: Array<{
      type: string;
      asset_code?: string;
    }>,
  ): string {
    for (const op of operations) {
      if (op.asset_code) return op.asset_code;
    }
    return 'XLM';
  }

  private mapOperationType(
    operations: Array<{ type: string }>,
  ): TransactionType {
    for (const op of operations) {
      switch (op.type) {
        case 'payment':
          return TransactionType.TRANSFER;
        case 'create_account':
          return TransactionType.TRANSFER;
        case 'path_payment':
          return TransactionType.TRANSFER;
        default:
          return TransactionType.UNKNOWN;
      }
    }
    return TransactionType.UNKNOWN;
  }
}
