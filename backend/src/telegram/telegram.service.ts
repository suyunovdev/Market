import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { verifyTelegramInitData, type VerifiedInitData } from './telegram-init-data.js';
import {
  buildTelegramStartLink,
  generateLinkCode,
  hashLinkCode,
  LINK_CODE_TTL_MS,
} from './telegram-link-code.util.js';
import type { TelegramLinkCodeResponseDto } from './dto/telegram.dto.js';

/**
 * Telegram integratsiyasi servisi (T-57).
 *
 * KONTRAKT HOLATI: `verifyInitData`, kod yaratish va SHA-256 xeshlash tayyor.
 * `TelegramLinkCode` va `User.telegramChatId` bazaga yozish T-05 dan keyin,
 * `grammy` bot polling va 21:00 cron esa T-42 dan keyin qo'shiladi.
 */
@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);

  constructor(private readonly configService: ConfigService) {}

  verifyInitData(initData: string): VerifiedInitData | null {
    const botToken = this.configService.get<string>('TELEGRAM_BOT_TOKEN') ?? '';
    return verifyTelegramInitData(initData, botToken);
  }

  async createLinkCode(userId: number): Promise<TelegramLinkCodeResponseDto> {
    const code = generateLinkCode();
    const _codeHash = hashLinkCode(code);
    const expiresAt = new Date(Date.now() + LINK_CODE_TTL_MS);
    const botUsername =
      this.configService.get<string>('TELEGRAM_BOT_USERNAME') || 'market_dokon_bot';

    // T-05 dan keyin `_codeHash` va `expiresAt` `TelegramLinkCode` jadvaliga saqlanadi.
    this.logger.log(`[stub] Telegram bog'lash kodi yaratildi: userId=${userId}, hashLen=${_codeHash.length}`);

    return {
      deepLink: buildTelegramStartLink(botUsername, `link_${code}`),
      expiresAt: expiresAt.toISOString(),
    };
  }

  async unlink(userId: number): Promise<void> {
    // T-05 dan keyin `User.telegramChatId = null` qilib yangilanadi.
    this.logger.log(`[stub] Telegram uzildi: userId=${userId}`);
  }
}
