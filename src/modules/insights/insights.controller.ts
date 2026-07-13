import { Controller, Get, Post, Param, UseGuards } from '@nestjs/common';
import { InsightsService } from './insights.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@Controller('insights')
@UseGuards(JwtAuthGuard)
export class InsightsController {
  constructor(private readonly insightsService: InsightsService) {}

  @Post('generate/:walletAddress')
  async generateInsights(@Param('walletAddress') walletAddress: string) {
    return this.insightsService.generateInsights(walletAddress);
  }

  @Get(':walletAddress')
  async getInsightsByWallet(@Param('walletAddress') walletAddress: string) {
    return this.insightsService.getInsightsByWallet(walletAddress);
  }

  @Get('detail/:id')
  async getInsightById(@Param('id') id: string) {
    return this.insightsService.getInsightById(id);
  }

  @Post('refresh/:walletAddress')
  async refreshInsights(@Param('walletAddress') walletAddress: string) {
    return this.insightsService.refreshInsights(walletAddress);
  }
}
