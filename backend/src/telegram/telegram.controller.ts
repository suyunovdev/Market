import { Controller, Delete, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { CurrentUser, Roles } from '../common/decorators/index.js';
import { TelegramService } from './telegram.service.js';
import { TelegramLinkCodeResponseDto } from './dto/telegram.dto.js';

@ApiTags('Telegram')
@ApiBearerAuth()
@Roles(Role.OWNER, Role.MANAGER)
@Controller('telegram')
export class TelegramController {
  constructor(private readonly telegramService: TelegramService) {}

  @Post('link-code')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: "Telegram'ni ulash uchun bir martalik havola olish (kontrakt)" })
  @ApiResponse({
    status: 201,
    description: '10 daqiqaga amal qiluvchi havola',
    type: TelegramLinkCodeResponseDto,
  })
  @ApiResponse({ status: 401, description: "Avtorizatsiyadan o'tilmagan" })
  @ApiResponse({ status: 403, description: 'Faqat OWNER va MANAGER uchun' })
  async createLinkCode(
    @CurrentUser('id') userId: number,
  ): Promise<TelegramLinkCodeResponseDto> {
    return this.telegramService.createLinkCode(userId);
  }

  @Delete('link')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Telegram akkauntini uzish (kontrakt)' })
  @ApiResponse({ status: 204, description: 'Telegram muvaffaqiyatli uzildi' })
  @ApiResponse({ status: 403, description: 'Faqat OWNER va MANAGER uchun' })
  async unlink(@CurrentUser('id') userId: number): Promise<void> {
    await this.telegramService.unlink(userId);
  }
}
