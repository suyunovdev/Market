import { Injectable, Logger } from '@nestjs/common';

/**
 * Buyurtma va hisobot xabarlarini Telegram orqali yuborish servisi (T-57).
 * Interfeys: docs/arxitektura.md, 4.1-bo'lim (`orders/` moduli chaqiradi).
 *
 * KONTRAKT HOLATI (stub): hozircha faqat logga yozadi (token va shaxsiy ma'lumotsiz).
 * `grammy` va T-05/T-42 tayyor bo'lgach haqiqiy xabar yuborish va kunlik cron ulanadi.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  async notifyNewOrder(orderId: number): Promise<void> {
    this.logger.log(`[stub] Yangi buyurtma xabari navbatga olinardi: orderId=${orderId}`);
  }

  async notifyOrderStatus(orderId: number): Promise<void> {
    this.logger.log(`[stub] Buyurtma holati xabari navbatga olinardi: orderId=${orderId}`);
  }
}
