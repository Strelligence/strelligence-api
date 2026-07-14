import { TransactionType } from '@prisma/client';

export interface ClassificationResult {
  type: TransactionType;
  confidence: number;
  reasoning: string;
}

export interface ClassificationRule {
  name: string;
  priority: number;
  classify(transaction: {
    amount: number;
    assetCode: string;
    memo: string | null;
    senderAddress?: string;
    receiverAddress?: string;
  }): ClassificationResult | null;
}
