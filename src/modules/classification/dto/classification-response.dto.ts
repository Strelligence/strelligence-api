import { TransactionType, ClassificationSource } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class ClassificationResponseDto {
  @ApiProperty({ description: 'Classification ID' })
  id!: string;

  @ApiProperty({ description: 'Transaction ID' })
  transactionId!: string;

  @ApiProperty({
    description: 'Classification result',
    enum: TransactionType,
    example: TransactionType.TRANSFER,
  })
  classification!: TransactionType;

  @ApiProperty({
    description: 'Confidence score (0-1)',
    example: 0.85,
  })
  confidenceScore!: number;

  @ApiProperty({
    description: 'Classification source',
    enum: ClassificationSource,
    example: ClassificationSource.RULE_ENGINE,
  })
  source!: ClassificationSource;

  @ApiProperty({
    description: 'Classification reasoning',
    nullable: true,
    example: 'High amount transfer between different wallets',
  })
  reasoning!: string | null;

  @ApiProperty({ description: 'Classification date' })
  createdAt!: Date;
}

export class BulkClassificationResultDto {
  @ApiProperty({ description: 'Transaction ID' })
  transactionId!: string;

  @ApiProperty({
    description: 'Classification result',
    enum: TransactionType,
  })
  classification!: TransactionType;

  @ApiProperty({ description: 'Confidence score' })
  confidenceScore!: number;

  @ApiProperty({ description: 'Classification reasoning' })
  reasoning!: string;
}
