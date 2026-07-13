import { TransactionType } from '@prisma/client';
import { ClassificationRule, ClassificationResult } from './base.rule';

export class AmountRangeRule implements ClassificationRule {
  name = 'amount-range';
  priority = 10;

  classify(transaction: { amount: number }): ClassificationResult | null {
    const { amount } = transaction;

    if (amount >= 10000) {
      return {
        type: TransactionType.INVESTMENT,
        confidence: 0.7,
        reasoning: 'Large transaction amount suggests investment activity',
      };
    }

    if (amount >= 1000 && amount < 10000) {
      return {
        type: TransactionType.TRANSFER,
        confidence: 0.6,
        reasoning: 'Medium transaction amount suggests transfer',
      };
    }

    if (amount >= 100 && amount < 1000) {
      return {
        type: TransactionType.EXPENSE,
        confidence: 0.5,
        reasoning: 'Moderate transaction amount suggests expense',
      };
    }

    if (amount < 10) {
      return {
        type: TransactionType.SUBSCRIPTION,
        confidence: 0.4,
        reasoning:
          'Small transaction amount suggests subscription or micro-payment',
      };
    }

    return null;
  }
}
