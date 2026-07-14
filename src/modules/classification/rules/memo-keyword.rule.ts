import { TransactionType } from '@prisma/client';
import { ClassificationRule, ClassificationResult } from './base.rule';

const SUBSCRIPTION_KEYWORDS = [
  'subscription',
  'monthly',
  'annual',
  'recurring',
  'membership',
  'premium',
  'pro plan',
  'basic plan',
];

const PAYROLL_KEYWORDS = [
  'salary',
  'payroll',
  'wages',
  'compensation',
  'bonus',
  'payment',
  'employee',
];

const SAVINGS_KEYWORDS = [
  'savings',
  'reserve',
  'emergency fund',
  'investment',
  'stake',
  'deposit',
];

export class MemoKeywordRule implements ClassificationRule {
  name = 'memo-keyword';
  priority = 20;

  classify(transaction: { memo: string | null }): ClassificationResult | null {
    const { memo } = transaction;
    if (!memo) return null;

    const lowerMemo = memo.toLowerCase();

    for (const keyword of SUBSCRIPTION_KEYWORDS) {
      if (lowerMemo.includes(keyword)) {
        return {
          type: TransactionType.SUBSCRIPTION,
          confidence: 0.8,
          reasoning: `Memo contains subscription-related keyword: "${keyword}"`,
        };
      }
    }

    for (const keyword of PAYROLL_KEYWORDS) {
      if (lowerMemo.includes(keyword)) {
        return {
          type: TransactionType.PAYROLL,
          confidence: 0.8,
          reasoning: `Memo contains payroll-related keyword: "${keyword}"`,
        };
      }
    }

    for (const keyword of SAVINGS_KEYWORDS) {
      if (lowerMemo.includes(keyword)) {
        return {
          type: TransactionType.SAVINGS,
          confidence: 0.7,
          reasoning: `Memo contains savings-related keyword: "${keyword}"`,
        };
      }
    }

    return null;
  }
}
