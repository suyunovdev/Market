export type TelegramStartPayload =
  | { type: 'empty' }
  | { type: 'store'; slug: string }
  | { type: 'link'; code: string }
  | { type: 'unknown' };

export type TelegramOrderStatus = 'NEW' | 'CONFIRMED' | 'READY' | 'COMPLETED' | 'CANCELLED';

export interface NewOrderNotificationData {
  orderNumber: number;
  total: number;
  itemsCount: number;
  panelUrl: string;
}

export interface DailyReportMessageData {
  storeName: string;
  date: string;
  totalSales: number;
  salesCount: number;
  avgCheck: number;
  debtGiven: number;
  lowStockCount: number;
}

function formatSom(amount: number): string {
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} so'm`;
}

/**
 * `/start` buyrug'i parametrini ajratadi (docs/arxitektura.md, 7.12-bo'lim).
 * - payload'siz → `{ type: 'empty' }`
 * - `s_<slug>` → `{ type: 'store', slug }`
 * - `link_<kod>` → `{ type: 'link', code }`
 */
export function parseStartPayload(rawText?: string | null): TelegramStartPayload {
  const trimmed = (rawText ?? '').trim();
  if (!trimmed) {
    return { type: 'empty' };
  }

  const withoutCommand = trimmed.replace(/^\/start(?:@\w+)?\s*/i, '').trim();
  if (!withoutCommand) {
    return { type: 'empty' };
  }

  if (withoutCommand.startsWith('s_')) {
    const slug = withoutCommand.slice(2).trim();
    if (/^[a-z0-9-]{3,40}$/.test(slug)) {
      return { type: 'store', slug };
    }
    return { type: 'unknown' };
  }

  if (withoutCommand.startsWith('link_')) {
    const code = withoutCommand.slice(5).trim();
    if (/^[A-Za-z0-9]{6,16}$/.test(code)) {
      return { type: 'link', code };
    }
    return { type: 'unknown' };
  }

  return { type: 'unknown' };
}

export function buildStoreWebAppUrl(appUrl: string, slug: string): string {
  const normalized = appUrl.replace(/\/+$/, '');
  return `${normalized}/s/${slug}`;
}

export function formatNewOrderMessage(data: NewOrderNotificationData): string {
  return [
    `Yangi buyurtma №${data.orderNumber}`,
    `Summa: ${formatSom(data.total)}`,
    `Tovarlar soni: ${data.itemsCount} ta`,
    `Panel: ${data.panelUrl}`,
  ].join('\n');
}

export function formatOrderStatusMessage(
  orderNumber: number,
  status: TelegramOrderStatus,
  cancelReason?: string | null,
): string {
  switch (status) {
    case 'NEW':
      return `Buyurtmangiz №${orderNumber} qabul qilindi.`;
    case 'CONFIRMED':
      return `Buyurtmangiz №${orderNumber} tasdiqlandi.`;
    case 'READY':
      return `Buyurtmangiz №${orderNumber} tayyor. Olib ketishingiz mumkin.`;
    case 'COMPLETED':
      return `Buyurtmangiz №${orderNumber} topshirildi. Xaridingiz uchun rahmat!`;
    case 'CANCELLED': {
      const reason = cancelReason?.trim();
      return reason
        ? `Buyurtmangiz №${orderNumber} bekor qilindi. Sabab: ${reason}`
        : `Buyurtmangiz №${orderNumber} bekor qilindi.`;
    }
  }
}

/**
 * 21:00 kunlik hisobot matni. Savdosiz kunlarda `null` qaytadi (xabar yuborilmaydi).
 */
export function formatDailyReportMessage(data: DailyReportMessageData): string | null {
  if (data.salesCount <= 0) {
    return null;
  }

  return [
    `Kunlik hisobot — ${data.storeName} (${data.date})`,
    `Savdo: ${formatSom(data.totalSales)}`,
    `Cheklar soni: ${data.salesCount} ta`,
    `O'rtacha chek: ${formatSom(data.avgCheck)}`,
    `Qarzga berilgan: ${formatSom(data.debtGiven)}`,
    `Kam qolgan tovarlar: ${data.lowStockCount} ta`,
  ].join('\n');
}
