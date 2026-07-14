export interface RecurringPatternResponseDto {
  id: string;
  walletId: string;
  merchantName: string | null;
  assetCode: string;
  averageAmount: string;
  intervalDays: number;
  confidenceScore: number;
  firstDetectedAt: Date;
  lastDetectedAt: Date;
  createdAt: Date;
}

export interface RecurringPatternWithTransactionsDto
  extends RecurringPatternResponseDto {
  transactions: {
    id: string;
    hash: string;
    amount: string;
    timestamp: Date;
    senderWalletId: string | null;
    receiverWalletId: string | null;
  }[];
}
