export interface UserResponseDto {
  id: string;
  walletAddress: string;
  email: string | null;
  createdAt: Date;
}

export interface AuthResponseDto {
  user: UserResponseDto;
  accessToken: string;
}
