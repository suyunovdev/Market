import { describe, expect, it } from 'vitest';
import { AppException } from '../common/errors.js';
import { applyMovement, mergeMovements, planApplyMany } from './movement-rules.js';

function detailsOf(fn: () => unknown): { code: string; details: unknown } {
  try {
    fn();
  } catch (err) {
    expect(err).toBeInstanceOf(AppException);
    const appErr = err as AppException;
    return { code: appErr.code, details: appErr.details };
  }
  throw new Error('Xato kutilgan edi');
}

describe('Qoldiq harakatlari qoidalari (T-27)', () => {
  it('kirim va chiqim: 10 + 5 = 15, 10 − 3 = 7', () => {
    const snap = { quantity: 10, reserved: 0 };
    expect(applyMovement(snap, 5, false)).toBe(15);
    expect(applyMovement(snap, -3, false)).toBe(7);
  });

  it("manfiy qoldiqqa tushish taqiqlangan bo'lsa — 422 INSUFFICIENT_STOCK", () => {
    const res = detailsOf(() => applyMovement({ quantity: 2, reserved: 0 }, -5, false));
    expect(res.code).toBe('INSUFFICIENT_STOCK');
    expect(res.details).toMatchObject({ available: 2, requested: 5 });
  });

  it("allowNegativeStock = true bo'lsa manfiy qoldiq saqlanadi: 2 − 5 = −3", () => {
    expect(applyMovement({ quantity: 2, reserved: 0 }, -5, true)).toBe(-3);
  });

  it("band qilingan (reserved) miqdor bo'sh qoldiqdan ayiriladi", () => {
    // 10 − 8 = 2 bo'sh; 3 ta chiqimga yetmaydi
    const res = detailsOf(() => applyMovement({ quantity: 10, reserved: 8 }, -3, false));
    expect(res.code).toBe('INSUFFICIENT_STOCK');
    // 2 ta chiqimga yetadi
    expect(applyMovement({ quantity: 10, reserved: 8 }, -2, false)).toBe(8);
  });

  it('kasr miqdorlar yaxlitlanmaydi: 0.1 + 0.2 = 0.3', () => {
    expect(applyMovement({ quantity: 0.1, reserved: 0 }, 0.2, false)).toBe(0.3);
  });

  it("mergeMovements: bir tovar qatorlari qo'shiladi, productId o'sish tartibida, 0 tashlanadi", () => {
    const merged = mergeMovements([
      { productId: 5, quantity: -2 },
      { productId: 2, quantity: 3 },
      { productId: 5, quantity: 2 },
      { productId: 3, quantity: 0 },
    ]);
    expect(merged).toEqual([{ productId: 2, quantity: 3 }]);
  });

  it("applyMany: yetmagan hamma tovar bitta 422 xatoda qaytadi, hech narsa yozilmaydi", () => {
    const stock = new Map([
      [1, { quantity: 2, reserved: 0 }],
      [2, { quantity: 1, reserved: 1 }],
    ]);
    const res = detailsOf(() =>
      planApplyMany(
        [
          { productId: 1, quantity: -3 },
          { productId: 2, quantity: -1 },
          { productId: 3, quantity: -1 },
        ],
        stock,
        false,
      ),
    );
    expect(res.code).toBe('INSUFFICIENT_STOCK');
    expect(res.details).toEqual({
      items: [
        { productId: 1, available: 2, requested: 3 },
        { productId: 2, available: 0, requested: 1 },
        { productId: 3, available: 0, requested: 1 },
      ],
    });
  });

  it("applyMany: qator yo'q tovar 0 dan boshlanadi, balanceAfter to'g'ri hisoblanadi", () => {
    const stock = new Map([[1, { quantity: 10, reserved: 0 }]]);
    const plan = planApplyMany(
      [
        { productId: 1, quantity: -4 },
        { productId: 1, quantity: -1 },
        { productId: 7, quantity: 5 },
      ],
      stock,
      false,
    );
    expect(plan).toEqual([
      { productId: 1, quantity: -5, balanceAfter: 5 },
      { productId: 7, quantity: 5, balanceAfter: 5 },
    ]);
  });

  it("applyMany: allowNegativeStock = true bo'lsa manfiy qoldiq ham rejalashtiriladi", () => {
    const plan = planApplyMany([{ productId: 1, quantity: -3 }], new Map([[1, { quantity: 1, reserved: 0 }]]), true);
    expect(plan).toEqual([{ productId: 1, quantity: -3, balanceAfter: -2 }]);
  });
});
