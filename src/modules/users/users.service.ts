import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { User } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByWalletAddress(address: string): Promise<User | null> {
    return this.prisma.user.findUnique({
      where: { walletAddress: address },
    });
  }

  async createWalletUser(data: {
    walletAddress: string;
    email?: string;
  }): Promise<User> {
    const existing = await this.findByWalletAddress(data.walletAddress);
    if (existing) {
      throw new ConflictException(
        'User with this wallet address already exists',
      );
    }

    return this.prisma.user.create({
      data: {
        walletAddress: data.walletAddress,
        email: data.email,
      },
    });
  }

  async updateEmail(userId: string, email: string): Promise<User> {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { email },
    });
  }

  async findOrCreateUser(data: {
    walletAddress: string;
    email?: string;
  }): Promise<User> {
    const existing = await this.findByWalletAddress(data.walletAddress);
    if (existing) {
      return existing;
    }
    return this.createWalletUser(data);
  }
}
