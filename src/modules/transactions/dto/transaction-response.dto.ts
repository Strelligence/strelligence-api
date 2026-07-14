import { TransactionType } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class TransactionResponseDto {
  @ApiProperty({ description: 'Transaction ID' })
  id!: string;

  @ApiProperty({ description: 'Stellar transaction hash' })
  hash!: string;

  @ApiProperty({ description: 'Sender wallet ID', nullable: true })
  senderWalletId!: string | null;

  @ApiProperty({ description: 'Receiver wallet ID', nullable: true })
  receiverWalletId!: string | null;

  @ApiProperty({ description: 'Transaction amount', example: '100.50' })
  amount!: string;

  @ApiProperty({ description: 'Asset code', example: 'XLM' })
  assetCode!: string;

  @ApiProperty({ description: 'Transaction memo', nullable: true })
  memo!: string | null;

  @ApiProperty({
    description: 'Transaction type',
    enum: TransactionType,
    example: TransactionType.TRANSFER,
  })
  transactionType!: TransactionType;

  @ApiProperty({ description: 'Transaction timestamp' })
  timestamp!: Date;

  @ApiProperty({ description: 'Record creation date' })
  createdAt!: Date;
}

export class TransactionListResponseDto {
  @ApiProperty({ description: 'List of transactions', type: [TransactionResponseDto] })
  data!: TransactionResponseDto[];

  @ApiProperty({
    description: 'Pagination metadata',
    type: 'object',
    properties: {
      total: { type: 'number', description: 'Total count' },
      page: { type: 'number', description: 'Current page' },
      limit: { type: 'number', description: 'Items per page' },
      hasNext: { type: 'boolean', description: 'Has next page' },
      cursor: { type: 'string', description: 'Next cursor', nullable: true },
    },
  })
  meta!: {
    total: number;
    page: number;
    limit: number;
    hasNext: boolean;
    cursor: string | null;
  };
}

export class TransactionStatsDto {
  @ApiProperty({ description: 'Wallet address' })
  walletAddress!: string;

  @ApiProperty({ description: 'Total transaction count' })
  totalTransactions!: number;

  @ApiProperty({ description: 'Total sent amount' })
  totalSent!: number;

  @ApiProperty({ description: 'Total received amount' })
  totalReceived!: number;

  @ApiProperty({
    description: 'Transaction counts by type',
    type: 'object',
    additionalProperties: { type: 'number' },
  })
  byType!: Record<TransactionType, number>;
}
