import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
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
import { WebhooksService } from './webhooks.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CreateWebhookSchema } from './dto/create-webhook.dto';

@ApiTags('Webhooks')
@Controller('webhooks')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WebhooksController {
  constructor(private readonly webhooksService: WebhooksService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new webhook' })
  @ApiResponse({ status: 201, description: 'Webhook created successfully' })
  async createWebhook(
    @CurrentUser() user: { userId: string },
    @Body() body: Record<string, unknown>,
  ) {
    const validated = CreateWebhookSchema.parse(body);
    return this.webhooksService.createWebhook(
      user.userId,
      validated.url,
      validated.events,
    );
  }

  @Get()
  @ApiOperation({ summary: 'List all webhooks for current user' })
  @ApiResponse({ status: 200, description: 'List of webhooks' })
  async listWebhooks(@CurrentUser() user: { userId: string }) {
    return this.webhooksService.listWebhooks(user.userId);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete a webhook' })
  @ApiResponse({ status: 200, description: 'Webhook deleted successfully' })
  @ApiResponse({ status: 404, description: 'Webhook not found' })
  @ApiResponse({ status: 403, description: 'Not webhook owner' })
  async deleteWebhook(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
  ) {
    await this.webhooksService.deleteWebhook(id, user.userId);
    return { message: 'Webhook deleted successfully' };
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle webhook active/disabled status' })
  @ApiResponse({ status: 200, description: 'Webhook status toggled' })
  @ApiResponse({ status: 404, description: 'Webhook not found' })
  async toggleWebhook(
    @CurrentUser() user: { userId: string },
    @Param('id') id: string,
  ) {
    return this.webhooksService.toggleWebhook(id, user.userId);
  }
}
