import { Module } from '@nestjs/common';
import { TelegramController } from './telegram.controller.js';
import { TelegramService } from './telegram.service.js';
import { NotificationsService } from './notifications.service.js';

@Module({
  controllers: [TelegramController],
  providers: [TelegramService, NotificationsService],
  exports: [TelegramService, NotificationsService],
})
export class TelegramModule {}
