export interface WalletResponseDto {
  id: string;
  address: string;
  userId: string;
  createdAt: Date;
}

export interface WalletSummaryDto extends WalletResponseDto {
  transactionCount: number;
  sentCount: number;
  receivedCount: number;
  recentActivity: {
    lastSentAt: Date | null;
    lastReceivedAt: Date | null;
  };
}
