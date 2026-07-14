import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { WalletsService } from './wallets.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RegisterWalletSchema } from './dto/register-wallet.dto';

@ApiTags('Wallets')
@Controller('wallets')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WalletsController {
  constructor(private readonly walletsService: WalletsService) {}

  @Post()
  @ApiOperation({ summary: 'Register a new wallet' })
  @ApiResponse({ status: 201, description: 'Wallet registered successfully' })
  @ApiResponse({ status: 409, description: 'Wallet already registered' })
  async registerWallet(
    @CurrentUser() user: { userId: string },
    @Body() body: Record<string, unknown>,
  ) {
    const validated = RegisterWalletSchema.parse(body);
    return this.walletsService.registerWallet(user.userId, validated.address);
  }

  @Get()
  @ApiOperation({ summary: 'Get all wallets for current user' })
  @ApiResponse({ status: 200, description: 'List of wallets' })
  async getWallets(@CurrentUser() user: { userId: string }) {
    return this.walletsService.getWalletsByUser(user.userId);
  }

  @Get(':address')
  @ApiOperation({ summary: 'Get wallet summary by address' })
  @ApiResponse({ status: 200, description: 'Wallet summary' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async getWalletSummary(@Param('address') address: string) {
    return this.walletsService.getWalletSummary(address);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove a wallet link' })
  @ApiResponse({ status: 200, description: 'Wallet removed successfully' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  @ApiResponse({ status: 403, description: 'Not wallet owner' })
  async removeWallet(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
  ) {
    await this.walletsService.removeWallet(id, user.userId);
    return { message: 'Wallet removed successfully' };
  }
}
