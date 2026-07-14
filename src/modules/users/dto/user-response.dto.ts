import { ApiProperty } from '@nestjs/swagger';

export class UserResponseDto {
  @ApiProperty({ description: 'User ID', example: 'uuid-v4' })
  id!: string;

  @ApiProperty({
    description: 'Stellar wallet address',
    example: 'GADE472C2JH5ZK5XQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ3ZQ',
  })
  walletAddress!: string;

  @ApiProperty({
    description: 'Email address',
    example: 'user@example.com',
    nullable: true,
  })
  email!: string | null;

  @ApiProperty({ description: 'Account creation date' })
  createdAt!: Date;
}

export class AuthResponseDto {
  @ApiProperty({ description: 'User profile', type: UserResponseDto })
  user!: UserResponseDto;

  @ApiProperty({ description: 'JWT access token', example: 'eyJhbGciOiJIUzI1NiIs...' })
  accessToken!: string;
}
