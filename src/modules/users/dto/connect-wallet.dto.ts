import { z } from 'zod';
import { ApiProperty } from '@nestjs/swagger';

export const ConnectWalletSchema = z.object({
  walletAddress: z.string().min(56).max(56),
  email: z.string().email().optional(),
});

export type ConnectWalletDto = z.infer<typeof ConnectWalletSchema>;

export class ConnectWalletSwaggerDto {
  @ApiProperty({
    description: 'Stellar wallet address (56 characters)',
    example: 'GADE472C2JH5ZK5XQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ',
  })
  walletAddress!: string;

  @ApiProperty({
    description: 'Optional email address',
    example: 'user@example.com',
    required: false,
  })
  email?: string;
}
