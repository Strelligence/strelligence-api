import { Injectable, Logger } from '@nestjs/common';
import * as StellarSdk from '@stellar/stellar-sdk';

@Injectable()
export class StellarClientService {
  private readonly server: StellarSdk.Horizon.Server;
  private readonly logger = new Logger(StellarClientService.name);

  constructor() {
    const horizonUrl =
      process.env.STELLAR_HORIZON_URL || 'https://horizon.stellar.org';
    this.server = new StellarSdk.Horizon.Server(horizonUrl);
  }

  async getLatestLedger(): Promise<number> {
    const ledger = await this.server.ledgers().order('desc').limit(1).call();
    return ledger.records[0].sequence;
  }

  async getTransactions(
    ledgerSequence: number,
  ): Promise<StellarSdk.Horizon.ServerApi.TransactionRecord[]> {
    const transactions = await this.server
      .transactions()
      .forLedger(ledgerSequence)
      .limit(200)
      .call();

    return transactions.records;
  }

  async getTransactionDetails(txHash: string) {
    try {
      const transaction = await this.server
        .transactions()
        .transaction(txHash)
        .call();
      const operations = await this.server
        .operations()
        .forTransaction(txHash)
        .limit(100)
        .call();

      return {
        transaction,
        operations: operations.records,
      };
    } catch (error) {
      this.logger.error(
        `Failed to fetch transaction ${txHash}: ${error instanceof Error ? error.message : 'Unknown error'}`,
      );
      throw error;
    }
  }
}
