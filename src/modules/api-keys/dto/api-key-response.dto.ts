import { ApiKeyStatus } from '@prisma/client';
import { ApiProperty } from '@nestjs/swagger';

export class ApiKeyResponseDto {
  @ApiProperty({ description: 'API key ID' })
  id!: string;

  @ApiProperty({ description: 'API key name', example: 'Production Server' })
  name!: string;

  @ApiProperty({
    description: 'Masked API key',
    example: 'strelligence_a1b2****3c4d',
  })
  key!: string;

  @ApiProperty({
    description: 'API key status',
    enum: ApiKeyStatus,
    example: ApiKeyStatus.ACTIVE,
  })
  status!: ApiKeyStatus;

  @ApiProperty({
    description: 'Last used timestamp',
    nullable: true,
  })
  lastUsedAt!: Date | null;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;
}

export class ApiKeyCreatedResponseDto {
  @ApiProperty({ description: 'API key ID' })
  id!: string;

  @ApiProperty({ description: 'API key name' })
  name!: string;

  @ApiProperty({
    description: 'Full API key (shown once, save securely)',
    example: 'strelligence_a1b2c3d4e5f6g7h8i9j0',
  })
  key!: string;

  @ApiProperty({
    description: 'API key status',
    enum: ApiKeyStatus,
  })
  status!: ApiKeyStatus;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;
}

export class ApiKeyStatsDto {
  @ApiProperty({ description: 'API key ID' })
  id!: string;

  @ApiProperty({ description: 'API key name' })
  name!: string;

  @ApiProperty({
    description: 'Last used timestamp',
    nullable: true,
  })
  lastUsedAt!: Date | null;

  @ApiProperty({ description: 'Creation date' })
  createdAt!: Date;
}
