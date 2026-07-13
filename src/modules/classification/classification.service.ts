import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { ClassificationSource, TransactionType } from '@prisma/client';
import { ClassificationRule } from './rules/base.rule';
import { AmountRangeRule } from './rules/amount-range.rule';
import { MemoKeywordRule } from './rules/memo-keyword.rule';
import { RecurringRule } from './rules/recurring.rule';
import { BulkClassificationResultDto } from './dto/classification-response.dto';

@Injectable()
export class ClassificationService {
  private rules: ClassificationRule[];

  constructor(private readonly prisma: PrismaService) {
    this.rules = [
      new AmountRangeRule(),
      new MemoKeywordRule(),
      new RecurringRule(),
    ].sort((a, b) => a.priority - b.priority);
  }

  async classifyTransaction(transactionId: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
      include: {
        senderWallet: { select: { address: true } },
        receiverWallet: { select: { address: true } },
      },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    const results: Array<{
      type: TransactionType;
      confidence: number;
      reasoning: string;
    }> = [];

    for (const rule of this.rules) {
      const result = rule.classify({
        amount: Number(transaction.amount),
        assetCode: transaction.assetCode,
        memo: transaction.memo,
        senderAddress: transaction.senderWallet?.address,
        receiverAddress: transaction.receiverWallet?.address,
      });

      if (result) {
        results.push(result);
      }
    }

    if (results.length === 0) {
      const defaultClassification =
        await this.prisma.transactionClassification.create({
          data: {
            transactionId,
            classification: TransactionType.UNKNOWN,
            confidenceScore: 0,
            source: ClassificationSource.RULE_ENGINE,
            reasoning: 'No rules matched this transaction',
          },
        });

      await this.prisma.transaction.update({
        where: { id: transactionId },
        data: { transactionType: TransactionType.UNKNOWN },
      });

      return defaultClassification;
    }

    const best = results.reduce((prev, curr) =>
      curr.confidence > prev.confidence ? curr : prev,
    );

    const classification = await this.prisma.transactionClassification.create({
      data: {
        transactionId,
        classification: best.type,
        confidenceScore: best.confidence,
        source: ClassificationSource.RULE_ENGINE,
        reasoning: best.reasoning,
      },
    });

    await this.prisma.transaction.update({
      where: { id: transactionId },
      data: { transactionType: best.type },
    });

    return classification;
  }

  async getClassificationsByTransaction(transactionId: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { id: transactionId },
    });

    if (!transaction) {
      throw new NotFoundException('Transaction not found');
    }

    return this.prisma.transactionClassification.findMany({
      where: { transactionId },
      orderBy: { confidenceScore: 'desc' },
    });
  }

  async reclassifyTransaction(transactionId: string) {
    await this.prisma.transactionClassification.deleteMany({
      where: { transactionId },
    });

    return this.classifyTransaction(transactionId);
  }

  async bulkClassify(
    transactionIds: string[],
  ): Promise<BulkClassificationResultDto[]> {
    const results: BulkClassificationResultDto[] = [];

    for (const transactionId of transactionIds) {
      try {
        const classification = await this.classifyTransaction(transactionId);
        results.push({
          transactionId,
          classification: classification.classification,
          confidenceScore: classification.confidenceScore,
          reasoning: classification.reasoning || '',
        });
      } catch {
        results.push({
          transactionId,
          classification: TransactionType.UNKNOWN,
          confidenceScore: 0,
          reasoning: 'Classification failed',
        });
      }
    }

    return results;
  }
}
