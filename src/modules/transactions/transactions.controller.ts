import { Controller, Get, Param, Query, UseGuards } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiQuery,
} from '@nestjs/swagger';
import { TransactionsService } from './transactions.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { TransactionQuerySchema } from './dto/transaction-query.dto';

@ApiTags('Transactions')
@Controller('transactions')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class TransactionsController {
  constructor(private readonly transactionsService: TransactionsService) {}

  @Get()
  @ApiOperation({ summary: 'Get transactions with filters' })
  @ApiResponse({ status: 200, description: 'List of transactions' })
  @ApiQuery({ name: 'wallet', required: false, description: 'Filter by wallet address' })
  @ApiQuery({ name: 'type', required: false, description: 'Filter by transaction type' })
  @ApiQuery({ name: 'asset', required: false, description: 'Filter by asset code' })
  @ApiQuery({ name: 'page', required: false, description: 'Page number' })
  @ApiQuery({ name: 'limit', required: false, description: 'Items per page' })
  async getTransactions(@Query() query: Record<string, unknown>) {
    const validated = TransactionQuerySchema.parse(query);
    return this.transactionsService.getTransactions(validated);
  }

  @Get('stats/:walletAddress')
  @ApiOperation({ summary: 'Get transaction statistics for a wallet' })
  @ApiResponse({ status: 200, description: 'Transaction statistics' })
  @ApiResponse({ status: 404, description: 'Wallet not found' })
  async getTransactionStats(@Param('walletAddress') walletAddress: string) {
    return this.transactionsService.getTransactionStats(walletAddress);
  }

  @Get(':hash')
  @ApiOperation({ summary: 'Get transaction by hash' })
  @ApiResponse({ status: 200, description: 'Transaction details' })
  @ApiResponse({ status: 404, description: 'Transaction not found' })
  async getTransactionByHash(@Param('hash') hash: string) {
    return this.transactionsService.getTransactionByHash(hash);
  }
}
