import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TransactionQuerySchema } from './dto/transaction-query.dto';

@Controller('transactions')
@UseGuards(JwtAuthGuard)
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  async getTransactions(@Query() query: Record<string, unknown>) {
    const validated = TransactionQuerySchema.parse(query);
    return this.transactionsService.getTransactions(validated);
  }

  @Get('stats/:walletAddress')
  async getTransactionStats(@Param('walletAddress') walletAddress: string) {
    return this.transactionsService.getTransactionStats(walletAddress);
  }

  @Get(':hash')
  async getTransactionByHash(@Param('hash') hash: string) {
    return this.transactionsService.getTransactionByHash(hash);
  }
}
