import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { CashflowService } from './cashflow.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CashflowQuerySchema } from './dto/cashflow-query.dto';

@ApiTags('Cashflow')
@Controller('cashflow')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CashflowController {
  constructor(private readonly cashflowService: CashflowService) {}

  @Get(':walletAddress/summary')
  @ApiOperation({ summary: 'Get cashflow summary for a wallet' })
  @ApiResponse({ status: 200, description: 'Cashflow summary' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async getSummary(
    @Param('walletAddress') walletAddress: string,
    @Query() query: Record<string, unknown>,
  ) {
    const validated = CashflowQuerySchema.parse(query);
    return this.cashflowService.getCashflowSummary(
      walletAddress,
      validated.period,
    );
  }

  @Get(':walletAddress/timeline')
  @ApiOperation({ summary: 'Get cashflow timeline for a wallet' })
  @ApiResponse({ status: 200, description: 'Cashflow timeline' })
  async getTimeline(
    @Param('walletAddress') walletAddress: string,
    @Query() query: Record<string, unknown>,
  ) {
    const validated = CashflowQuerySchema.parse(query);
    const endDate = validated.endDate
      ? new Date(validated.endDate)
      : new Date();
    const startDate = validated.startDate
      ? new Date(validated.startDate)
      : new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

    return this.cashflowService.getCashflowTimeline(
      walletAddress,
      startDate,
      endDate,
      validated.granularity,
    );
  }

  @Get(':walletAddress/compare')
  @ApiOperation({ summary: 'Compare cashflow between two periods' })
  @ApiResponse({ status: 200, description: 'Period comparison' })
  async comparePeriods(
    @Param('walletAddress') walletAddress: string,
    @Query() query: Record<string, unknown>,
  ) {
    const validated = CashflowQuerySchema.parse(query);

    const currentStart = validated.currentStart
      ? new Date(validated.currentStart)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const currentEnd = validated.currentEnd
      ? new Date(validated.currentEnd)
      : new Date();
    const previousStart = validated.previousStart
      ? new Date(validated.previousStart)
      : new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
    const previousEnd = validated.previousEnd
      ? new Date(validated.previousEnd)
      : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

    return this.cashflowService.getPeriodComparison(
      walletAddress,
      currentStart,
      currentEnd,
      previousStart,
      previousEnd,
    );
  }

  @Get(':walletAddress/income-breakdown')
  @ApiOperation({ summary: 'Get income breakdown for a wallet' })
  @ApiResponse({ status: 200, description: 'Income breakdown' })
  async getIncomeBreakdown(
    @Param('walletAddress') walletAddress: string,
    @Query() query: Record<string, unknown>,
  ) {
    const validated = CashflowQuerySchema.parse(query);
    return this.cashflowService.getIncomeBreakdown(
      walletAddress,
      validated.period,
    );
  }

  @Get(':walletAddress/expense-breakdown')
  @ApiOperation({ summary: 'Get expense breakdown for a wallet' })
  @ApiResponse({ status: 200, description: 'Expense breakdown' })
  async getExpenseBreakdown(
    @Param('walletAddress') walletAddress: string,
    @Query() query: Record<string, unknown>,
  ) {
    const validated = CashflowQuerySchema.parse(query);
    return this.cashflowService.getExpenseBreakdown(
      walletAddress,
      validated.period,
    );
  }
}
