import { TransactionType } from '@prisma/client';

export interface TransactionResponseDto {
  id: string;
  hash: string;
  senderWalletId: string | null;
  receiverWalletId: string | null;
  amount: string;
  assetCode: string;
  memo: string | null;
  transactionType: TransactionType;
  timestamp: Date;
  createdAt: Date;
}

export interface TransactionListResponseDto {
  data: TransactionResponseDto[];
  meta: {
    total: number;
    page: number;
    limit: number;
    hasNext: boolean;
    cursor: string | null;
  };
}

export interface TransactionStatsDto {
  walletAddress: string;
  totalTransactions: number;
  totalSent: number;
  totalReceived: number;
  byType: Record<TransactionType, number>;
}
