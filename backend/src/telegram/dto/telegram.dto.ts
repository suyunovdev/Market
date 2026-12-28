import { ApiProperty } from '@nestjs/swagger';

export class TelegramLinkCodeResponseDto {
  @ApiProperty({
    example: 'https://t.me/market_bot?start=link_AB12CD34',
    description: "Telegram'da xodim akkauntini ulash uchun bir martalik havola",
  })
  deepLink!: string;

  @ApiProperty({
    example: '2026-12-28T15:10:00.000Z',
    description: 'Kodning amal qilish muddati (10 daqiqa)',
  })
  expiresAt!: string;
}
