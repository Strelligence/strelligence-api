import { TransactionType } from '@prisma/client';
import { ClassificationRule, ClassificationResult } from './base.rule';

export class RecurringRule implements ClassificationRule {
  name = 'recurring';
  priority = 30;

  private readonly knownRecurringAddresses: string[] = [
    'GCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCC',
  ];

  classify(transaction: {
    senderAddress?: string;
    receiverAddress?: string;
  }): ClassificationResult | null {
    const { senderAddress, receiverAddress } = transaction;

    if (senderAddress && this.knownRecurringAddresses.includes(senderAddress)) {
      return {
        type: TransactionType.SUBSCRIPTION,
        confidence: 0.9,
        reasoning: 'Transaction from known recurring payment address',
      };
    }

    if (
      receiverAddress &&
      this.knownRecurringAddresses.includes(receiverAddress)
    ) {
      return {
        type: TransactionType.SAVINGS,
        confidence: 0.85,
        reasoning: 'Transaction to known savings/reserve address',
      };
    }

    return null;
  }
}
