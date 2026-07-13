import { TransactionType, ClassificationSource } from '@prisma/client';

export interface ClassificationResponseDto {
  id: string;
  transactionId: string;
  classification: TransactionType;
  confidenceScore: number;
  source: ClassificationSource;
  reasoning: string | null;
  createdAt: Date;
}

export interface BulkClassificationResultDto {
  transactionId: string;
  classification: TransactionType;
  confidenceScore: number;
  reasoning: string;
}
