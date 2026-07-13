import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { WalletsService } from './wallets.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RegisterWalletSchema } from './dto/register-wallet.dto';

@Controller('wallets')
@UseGuards(JwtAuthGuard)
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @Post()
  async registerWallet(
    @CurrentUser() user: { userId: string },
    @Body() body: Record<string, unknown>,
  ) {
    const validated = RegisterWalletSchema.parse(body);
    return this.walletsService.registerWallet(user.userId, validated.address);
  }

  @Get()
  async getWallets(@CurrentUser() user: { userId: string }) {
    return this.walletsService.getWalletsByUser(user.userId);
  }

  @Get(':address')
  async getWalletSummary(@Param('address') address: string) {
    return this.walletsService.getWalletSummary(address);
  }

  @Delete(':id')
  async removeWallet(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
  ) {
    await this.walletsService.removeWallet(id, user.userId);
    return { message: 'Wallet removed successfully' };
  }
}
