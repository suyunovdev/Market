import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';

/**
 * T-59: buyurtma uchun qoldiqni band qilish va bo'shatish (arxitektura.md 7.11).
 * Hozir xotiradagi `Map` ustida ishlaydi; T-05 dan keyin `StockService.reserve(tx, ...)`
 * va `release(tx, ...)` shu qoidalarni Prisma tranzaksiyasi ichida ishlatadi.
 */

export interface StockRow {
  quantity: number;
  reserved: number;
}

export interface OrderStockItem {
  productId: number;
  quantity: number;
}

/**
 * Band qilish (`CONFIRMED`): `reserved += quantity`.
 * Bo'sh qoldiq (quantity − reserved) yetmasa — 422 INSUFFICIENT_STOCK,
 * tekshiruv hammasi birinchi bo'lgani uchun hech qanday qator o'zgarmaydi.
 */
export function reserveStock(
  stock: Map<number, StockRow>,
  items: OrderStockItem[],
): void {
  const shortages: { productId: number; available: number; requested: number }[] = [];
  for (const item of items) {
    const row = stock.get(item.productId);
    const available = row ? row.quantity - row.reserved : 0;
    if (item.quantity > available) {
      shortages.push({ productId: item.productId, available, requested: item.quantity });
    }
  }
  if (shortages.length > 0) {
    throw new AppException(
      ErrorCode.INSUFFICIENT_STOCK,
      HttpStatus.UNPROCESSABLE_ENTITY,
      'Tasdiqlash uchun qoldiq yetarli emas',
      { items: shortages },
    );
  }
  for (const item of items) {
    const row = stock.get(item.productId);
    if (row) {
      row.reserved += item.quantity;
    }
  }
}

/**
 * Bo'shatish (`CANCELLED`): `reserved -= quantity`.
 * `reserved` hech qachon 0 dan pastga tushmaydi.
 */
export function releaseStock(
  stock: Map<number, StockRow>,
  items: OrderStockItem[],
): void {
  for (const item of items) {
    const row = stock.get(item.productId);
    if (row) {
      row.reserved = Math.max(0, row.reserved - item.quantity);
    }
  }
}

/** Bo'sh qoldiq: hozir sotilishi mumkin bo'lgan miqdor. */
export function availableOf(row: StockRow | undefined): number {
  return row ? row.quantity - row.reserved : 0;
}
