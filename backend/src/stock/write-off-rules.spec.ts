import { describe, expect, it } from 'vitest';
import { AppException } from '../common/errors.js';
import {
  assertWriteOffAvailable,
  mergeWriteOffItems,
  normalizeWriteOffReason,
  planWriteOffMovements,
} from './write-off-rules.js';

describe('Hisobdan chiqarish qoidalari (T-32)', () => {
  const stock = new Map([
    [1, { quantity: 10, reserved: 0 }],
    [2, { quantity: 5, reserved: 4 }],
  ]);

  it("sabab bo'sh joylarsiz 3–200 belgi bo'lishi kerak", () => {
    expect(normalizeWriteOffReason('  Muddati o\'tgan  ')).toBe("Muddati o'tgan");
    expect(() => normalizeWriteOffReason('ab')).toThrow(AppException);
    expect(() => normalizeWriteOffReason('   ')).toThrow(AppException);
    expect(() => normalizeWriteOffReason('a'.repeat(201))).toThrow(AppException);
  });

  it("bir tovarda bir necha qator bo'lsa miqdorlar qo'shiladi", () => {
    expect(
      mergeWriteOffItems([
        { productId: 1, quantity: 2 },
        { productId: 1, quantity: 3 },
        { productId: 2, quantity: 1 },
      ]),
    ).toEqual([
      { productId: 1, quantity: 5 },
      { productId: 2, quantity: 1 },
    ]);
  });

  it('yetarli qoldiq bo\'lsa harakatlar manfiy miqdor bilan qaytadi', () => {
    expect(planWriteOffMovements([{ productId: 1, quantity: 4 }], stock)).toEqual([
      { productId: 1, quantity: -4 },
    ]);
  });

  it('qoldiqdan ko\'p bo\'lsa — 422 INSUFFICIENT_STOCK (manfiyga tushmaydi)', () => {
    try {
      assertWriteOffAvailable([{ productId: 1, quantity: 11 }], stock);
      expect.unreachable('xato chiqishi kerak edi');
    } catch (error) {
      const ex = error as AppException;
      expect(ex.code).toBe('INSUFFICIENT_STOCK');
      expect(ex.details).toEqual({
        items: [{ productId: 1, available: 10, requested: 11 }],
      });
    }
  });

  it('band qilingan qoldiq hisobga olinadi: 5 dona, 4 band → faqat 1 ta chiqarish mumkin', () => {
    expect(() => assertWriteOffAvailable([{ productId: 2, quantity: 2 }], stock)).toThrow(
      AppException,
    );
    expect(() => assertWriteOffAvailable([{ productId: 2, quantity: 1 }], stock)).not.toThrow();
  });

  it('yetmagan hamma tovar bitta xatoda qaytadi', () => {
    try {
      assertWriteOffAvailable(
        [
          { productId: 1, quantity: 20 },
          { productId: 2, quantity: 3 },
        ],
        stock,
      );
      expect.unreachable('xato chiqishi kerak edi');
    } catch (error) {
      const ex = error as AppException;
      expect(ex.details).toEqual({
        items: [
          { productId: 1, available: 10, requested: 20 },
          { productId: 2, available: 1, requested: 3 },
        ],
      });
    }
  });

  it("qoldiq qatori yo'q tovar ham yetarli emas deb hisoblanadi", () => {
    expect(() => assertWriteOffAvailable([{ productId: 99, quantity: 1 }], stock)).toThrow(
      AppException,
    );
  });

  it("miqdor 0 yoki manfiy bo'lsa — 422 INVALID_QUANTITY", () => {
    expect(() => assertWriteOffAvailable([{ productId: 1, quantity: 0 }], stock)).toThrow(
      AppException,
    );
  });
});
