import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';

/**
 * T-27: `StockService.apply()` qoidalari (arxitektura.md 7.4).
 * Sof hisob-kitob — bazaga tegmaydi. Prisma yozuvi T-05 dan keyin:
 * `SELECT … FOR UPDATE` → shu funksiya → `Stock.quantity` va `StockMovement` yoziladi.
 */
export interface MovementStockSnapshot {
  /** Hozirgi qoldiq (manfiy ham bo'lishi mumkin). */
  quantity: number;
  /** Buyurtmaga band qilingan miqdor. */
  reserved: number;
}

export interface StockMovementInput {
  productId: number;
  /** + kirim, − chiqim. */
  quantity: number;
}

export interface PlannedMovement extends StockMovementInput {
  /** Harakatdan keyingi qoldiq (`balanceAfter`). */
  balanceAfter: number;
}

/**
 * Bitta harakatni qo'llaydi: yangi qoldiqni qaytaradi yoki
 * 422 INSUFFICIENT_STOCK tashlaydi.
 *
 * Chiqimda: `allowNegativeStock = false` bo'lsa bo'sh qoldiq
 * (`quantity − reserved`) yetmasa — xato. Kirimda tekshiruv yo'q.
 */
export function applyMovement(
  snapshot: MovementStockSnapshot,
  delta: number,
  allowNegativeStock: boolean,
): number {
  if (delta < 0 && !allowNegativeStock) {
    const available = snapshot.quantity - snapshot.reserved;
    if (available + delta < 0) {
      throw new AppException(
        ErrorCode.INSUFFICIENT_STOCK,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Qoldiq yetarli emas',
        { available, requested: -delta },
      );
    }
  }
  return Math.round((snapshot.quantity + delta) * 1000) / 1000;
}

/**
 * `applyMany` uchun: bir tovar bir necha qatorda kelsa — miqdorlarni qo'shadi
 * va `productId` bo'yicha o'sish tartibida qaytaradi (deadlock bo'lmasligi uchun).
 */
export function mergeMovements(items: StockMovementInput[]): StockMovementInput[] {
  const byProduct = new Map<number, number>();
  for (const item of items) {
    byProduct.set(item.productId, (byProduct.get(item.productId) ?? 0) + item.quantity);
  }
  return [...byProduct.entries()]
    .map(([productId, quantity]) => ({
      productId,
      quantity: Math.round(quantity * 1000) / 1000,
    }))
    .filter((item) => item.quantity !== 0)
    .sort((a, b) => a.productId - b.productId);
}

/**
 * Bir nechta tovarni bitta tranzaksiyada qo'llash rejasi.
 * Qator yo'q bo'lsa — qoldiq 0 (`reserved` 0) deb olinadi.
 * Yetmagan hamma tovar bitta 422 INSUFFICIENT_STOCK (`details.items`) da qaytadi.
 */
export function planApplyMany(
  movements: StockMovementInput[],
  stock: ReadonlyMap<number, MovementStockSnapshot>,
  allowNegativeStock: boolean,
): PlannedMovement[] {
  const merged = mergeMovements(movements);
  if (!allowNegativeStock) {
    const shortages: { productId: number; available: number; requested: number }[] = [];
    for (const item of merged) {
      if (item.quantity >= 0) continue;
      const snap = stock.get(item.productId) ?? { quantity: 0, reserved: 0 };
      const available = snap.quantity - snap.reserved;
      if (available + item.quantity < 0) {
        shortages.push({
          productId: item.productId,
          available,
          requested: -item.quantity,
        });
      }
    }
    if (shortages.length > 0) {
      throw new AppException(
        ErrorCode.INSUFFICIENT_STOCK,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Qoldiq yetarli emas',
        { items: shortages },
      );
    }
  }
  return merged.map((item) => {
    const snap = stock.get(item.productId) ?? { quantity: 0, reserved: 0 };
    const balanceAfter = Math.round((snap.quantity + item.quantity) * 1000) / 1000;
    return { productId: item.productId, quantity: item.quantity, balanceAfter };
  });
}
