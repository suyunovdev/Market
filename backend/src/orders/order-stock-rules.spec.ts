import { describe, expect, it } from 'vitest';
import { AppException } from '../common/errors.js';
import {
  availableOf,
  releaseStock,
  reserveStock,
  type StockRow,
} from './order-stock-rules.js';

function stockWith(rows: Record<number, StockRow>): Map<number, StockRow> {
  return new Map(Object.entries(rows).map(([id, row]) => [Number(id), { ...row }]));
}

function errorOf(fn: () => void): AppException {
  try {
    fn();
  } catch (err) {
    if (err instanceof AppException) return err;
    throw err;
  }
  throw new Error('Xato kutilgan edi, lekin chiqmadi');
}

describe("T-71: band qilishda takroriy qatorlar", () => {
  it('bir tovar ikki qatorda bo\'lsa, miqdor JAMI bo\'yicha tekshiriladi', () => {
    const stock = stockWith({ 1: { quantity: 5, reserved: 0 } });

    // 3 + 3 = 6, lekin bo'sh qoldiq faqat 5 — band qilish mumkin emas.
    const err = errorOf(() =>
      reserveStock(stock, [
        { productId: 1, quantity: 3 },
        { productId: 1, quantity: 3 },
      ]),
    );

    expect(err.code).toBe('INSUFFICIENT_STOCK');
    expect(err.details).toEqual({
      items: [{ productId: 1, available: 5, requested: 6 }],
    });
    // Xato chiqqach qoldiq umuman o'zgarmaydi.
    expect(stock.get(1)).toEqual({ quantity: 5, reserved: 0 });
    expect(availableOf(stock.get(1))).toBe(5);
  });

  it('takroriy qatorlar yetarli bo\'lsa, band qilish bitta marta jami bo\'ladi', () => {
    const stock = stockWith({ 1: { quantity: 10, reserved: 0 } });

    reserveStock(stock, [
      { productId: 1, quantity: 3 },
      { productId: 1, quantity: 4 },
    ]);

    expect(stock.get(1)).toEqual({ quantity: 10, reserved: 7 });
    expect(availableOf(stock.get(1))).toBe(3);
  });

  it('bo\'shatish takroriy qatorlarni ham jami bo\'yicha ayiradi va 0 dan pastga tushmaydi', () => {
    const stock = stockWith({ 1: { quantity: 10, reserved: 7 } });

    releaseStock(stock, [
      { productId: 1, quantity: 3 },
      { productId: 1, quantity: 4 },
    ]);
    expect(stock.get(1)?.reserved).toBe(0);

    reserveStock(stock, [{ productId: 1, quantity: 2 }]);
    releaseStock(stock, [
      { productId: 1, quantity: 2 },
      { productId: 1, quantity: 2 },
    ]);
    expect(stock.get(1)?.reserved).toBe(0);
  });
});
