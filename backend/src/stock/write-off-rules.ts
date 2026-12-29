import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';

/**
 * T-32: hisobdan chiqarish qoidalari (arxitektura.md 7.4).
 * Sof tekshiruv — bazaga tegmaydi.
 * Bu yerda `allowNegativeStock`dan qat'i nazar qoldiq manfiyga tushmaydi.
 */
export interface WriteOffInputItem {
  productId: number;
  quantity: number;
}

export interface StockSnapshot {
  quantity: number;
  reserved: number;
}

/** Sabab: bo'sh joylarsiz 3–200 belgi. */
export function normalizeWriteOffReason(reason: string): string {
  const clean = reason.trim();
  if (clean.length < 3 || clean.length > 200) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Sabab 3 dan 200 gacha belgi bo'lishi kerak",
      { fields: [{ field: 'reason', message: "3–200 belgi" }] },
    );
  }
  return clean;
}

/** Bir tovar bir necha qatorda kelsa — miqdorlarni qo'shadi (tartib saqlanadi). */
export function mergeWriteOffItems(items: WriteOffInputItem[]): WriteOffInputItem[] {
  const byProduct = new Map<number, number>();
  for (const item of items) {
    byProduct.set(item.productId, (byProduct.get(item.productId) ?? 0) + item.quantity);
  }
  return [...byProduct.entries()].map(([productId, quantity]) => ({
    productId,
    quantity: Math.round(quantity * 1000) / 1000,
  }));
}

/**
 * Qoldiq yetarliligini tekshiradi. Yetmagan tovarlar bo'lsa — bitta
 * 422 INSUFFICIENT_STOCK (`details.items`) xatosi, hech narsa yozilmaydi.
 */
export function assertWriteOffAvailable(
  items: WriteOffInputItem[],
  stock: ReadonlyMap<number, StockSnapshot>,
): void {
  const shortages: { productId: number; available: number; requested: number }[] = [];
  for (const item of items) {
    if (item.quantity <= 0) {
      throw new AppException(
        ErrorCode.INVALID_QUANTITY,
        HttpStatus.UNPROCESSABLE_ENTITY,
        "Miqdor noldan katta bo'lishi kerak",
        { field: 'quantity', productId: item.productId, value: item.quantity },
      );
    }
    const snap = stock.get(item.productId);
    const available = snap ? snap.quantity - snap.reserved : 0;
    if (item.quantity > available) {
      shortages.push({ productId: item.productId, available, requested: item.quantity });
    }
  }
  if (shortages.length > 0) {
    throw new AppException(
      ErrorCode.INSUFFICIENT_STOCK,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Hisobdan chiqarish uchun qoldiq yetarli emas",
      { items: shortages },
    );
  }
}

/** Hisobdan chiqarish uchun harakatlar ro'yxati: manfiy miqdor bilan. */
export function planWriteOffMovements(
  items: WriteOffInputItem[],
  stock: ReadonlyMap<number, StockSnapshot>,
): { productId: number; quantity: number }[] {
  const merged = mergeWriteOffItems(items);
  assertWriteOffAvailable(merged, stock);
  return merged.map((item) => ({ productId: item.productId, quantity: -item.quantity }));
}
