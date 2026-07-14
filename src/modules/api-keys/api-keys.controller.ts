import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  Body,
  UseGuards,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
} from '@nestjs/swagger';
import { ApiKeysService } from './api-keys.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateApiKeySchema } from './dto/create-api-key.dto';

@ApiTags('API Keys')
@Controller('api-keys')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ApiKeysController {
  constructor(private readonly apiKeysService: ApiKeysService) {}

  @Post()
  @ApiOperation({ summary: 'Generate a new API key' })
  @ApiResponse({ status: 201, description: 'API key created (shown once)' })
  async createApiKey(
    @CurrentUser() user: { userId: string },
    @Body() body: Record<string, unknown>,
  ) {
    const validated = CreateApiKeySchema.parse(body);
    return this.apiKeysService.generateKey(user.userId, validated.name);
  }

  @Get()
  @ApiOperation({ summary: 'List all API keys (masked)' })
  @ApiResponse({ status: 200, description: 'List of API keys' })
  async listApiKeys(@CurrentUser() user: { userId: string }) {
    return this.apiKeysService.listKeys(user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Revoke an API key' })
  @ApiResponse({ status: 200, description: 'API key revoked' })
  @ApiResponse({ status: 404, description: 'API key not found' })
  @ApiResponse({ status: 403, description: 'Not key owner' })
  async revokeApiKey(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
  ) {
    await this.apiKeysService.revokeKey(id, user.userId);
    return { message: 'API key revoked successfully' };
  }

  @Get(':id/stats')
  @ApiOperation({ summary: 'Get API key usage statistics' })
  @ApiResponse({ status: 200, description: 'API key statistics' })
  @ApiResponse({ status: 404, description: 'API key not found' })
  async getApiKeyStats(@Param('id') id: string) {
    return this.apiKeysService.getKeyStats(id);
  }
}
