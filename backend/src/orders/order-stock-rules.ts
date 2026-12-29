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
  // T-71: bir tovar bir nechta qatorda kelishi mumkin (masalan, 3 + 3) —
  // shuning uchun avval miqdorlarni tovar bo'yicha JAMLaymiz.
  const totals = totalByProduct(items);
  const shortages: { productId: number; available: number; requested: number }[] = [];
  for (const [productId, requested] of totals) {
    const row = stock.get(productId);
    const available = row ? row.quantity - row.reserved : 0;
    if (requested > available) {
      shortages.push({ productId, available, requested });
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
  for (const [productId, requested] of totals) {
    const row = stock.get(productId);
    if (row) {
      row.reserved += requested;
    }
  }
}

/** Takroriy qatorlarni tovar bo'yicha jamlaydi: [{1:3},{1:4}] → {1:7}. */
function totalByProduct(items: OrderStockItem[]): Map<number, number> {
  const totals = new Map<number, number>();
  for (const item of items) {
    totals.set(item.productId, (totals.get(item.productId) ?? 0) + item.quantity);
  }
  return totals;
}

/**
 * Bo'shatish (`CANCELLED`): `reserved -= quantity`.
 * `reserved` hech qachon 0 dan pastga tushmaydi.
 */
export function releaseStock(
  stock: Map<number, StockRow>,
  items: OrderStockItem[],
): void {
  for (const [productId, quantity] of totalByProduct(items)) {
    const row = stock.get(productId);
    if (row) {
      row.reserved = Math.max(0, row.reserved - quantity);
    }
  }
}

/** Bo'sh qoldiq: hozir sotilishi mumkin bo'lgan miqdor. */
export function availableOf(row: StockRow | undefined): number {
  return row ? row.quantity - row.reserved : 0;
}
