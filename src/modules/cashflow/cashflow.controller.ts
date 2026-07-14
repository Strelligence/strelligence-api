import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { CashflowService } from './cashflow.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CashflowQuerySchema } from './dto/cashflow-query.dto';

@Controller('cashflow')
@UseGuards(JwtAuthGuard)
export class CashflowController {
  constructor(private readonly cashflowService: CashflowService) {}

  @Get(':walletAddress/summary')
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
