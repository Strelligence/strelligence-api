import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { InsightsService } from './insights.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('Insights')
@Controller('insights')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Post('generate/:walletAddress')
  @ApiOperation({ summary: 'Generate financial insights for a wallet' })
  @ApiResponse({ status: 201, description: 'Insights generated' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async generateInsights(@Param('walletAddress') walletAddress: string) {
    return this.insightsService.generateInsights(walletAddress);
  }

  @Get(':walletAddress')
  @ApiOperation({ summary: 'Get insights for a wallet' })
  @ApiResponse({ status: 200, description: 'List of insights' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async getInsightsByWallet(@Param('walletAddress') walletAddress: string) {
    return this.insightsService.getInsightsByWallet(walletAddress);
  }

  @Get('detail/:id')
  @ApiOperation({ summary: 'Get insight by ID' })
  @ApiResponse({ status: 200, description: 'Insight details' })
  @ApiResponse({ status: 404, description: 'Insight not found' })
  async getInsightById(@Param('id') id: string) {
    return this.insightsService.getInsightById(id);
  }

  @Post('refresh/:walletAddress')
  @ApiOperation({ summary: 'Refresh insights for a wallet' })
  @ApiResponse({ status: 200, description: 'Insights refreshed' })
  async refreshInsights(@Param('walletAddress') walletAddress: string) {
    return this.insightsService.refreshInsights(walletAddress);
  }
}
