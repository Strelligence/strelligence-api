import {
  Controller,
  Post,
  Get,
  Body,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ConnectWalletSchema } from './dto/connect-wallet.dto';
import { JwtService } from '@nestjs/jwt';

@ApiTags('Auth')
@Controller('auth')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) {}

  @Post('connect-wallet')
  @ApiOperation({ summary: 'Connect wallet and get JWT token' })
  @ApiResponse({ status: 201, description: 'Wallet connected successfully' })
  @ApiResponse({ status: 400, description: 'Invalid wallet address' })
  async connectWallet(@Body() body: Record<string, unknown>) {
    const validated = ConnectWalletSchema.parse(body);
    const user = await this.usersService.findOrCreateUser(validated);

    const payload = { sub: user.id, walletAddress: user.walletAddress };
    const accessToken = this.jwtService.sign(payload);

    return {
      user: {
        id: user.id,
        walletAddress: user.walletAddress,
        email: user.email,
        createdAt: user.createdAt,
      },
      accessToken,
    };
  }

  @UseGuards(JwtAuthGuard)
  @Get('me')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get current user profile' })
  @ApiResponse({ status: 200, description: 'User profile retrieved' })
  @ApiResponse({ status: 401, description: 'Unauthorized' })
  async getProfile(
    @CurrentUser() user: { userId: string; walletAddress: string },
  ) {
    const found = await this.usersService.findByWalletAddress(
      user.walletAddress,
    );
    return {
      id: found!.id,
      walletAddress: found!.walletAddress,
      email: found!.email,
      createdAt: found!.createdAt,
    };
  }
}
