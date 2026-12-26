import { describe, expect, it } from 'vitest';
import { AppException } from '../common/errors.js';
import {
  assertAllCounted,
  buildInventoryDiffs,
  countUncounted,
  planInventoryAdjustments,
} from './inventory-diff.js';

describe('Inventarizatsiya farqi (T-32)', () => {
  const stock = new Map<number, number>([
    [1, 10],
    [2, 4],
    [3, 7],
  ]);

  it('ortiqcha, kam va mos qatorlar (+, −, 0)', () => {
    const diffs = buildInventoryDiffs(
      [
        { productId: 1, countedQty: 12 },
        { productId: 2, countedQty: 1 },
        { productId: 3, countedQty: 7 },
      ],
      stock,
    );
    expect(diffs).toEqual([
      { productId: 1, expectedQty: 10, countedQty: 12, difference: 2 },
      { productId: 2, expectedQty: 4, countedQty: 1, difference: -3 },
      { productId: 3, expectedQty: 7, countedQty: 7, difference: 0 },
    ]);
  });

  it('sanash paytida 1 dona sotildi: 10 → 9, sanalgan 8, farq −1', () => {
    // Yaratishda qoldiq 10 edi, sanalgan 8. Yakunlashdan oldin hozirgi qoldiq 9.
    const diffs = buildInventoryDiffs([{ productId: 1, countedQty: 8 }], new Map([[1, 9]]));
    expect(diffs[0]).toEqual({ productId: 1, expectedQty: 9, countedQty: 8, difference: -1 });
  });

  it("qoldiq topilmasa (yangi tovar) expectedQty = 0", () => {
    const diffs = buildInventoryDiffs([{ productId: 99, countedQty: 3 }], stock);
    expect(diffs[0].expectedQty).toBe(0);
    expect(diffs[0].difference).toBe(3);
  });

  it('sanalmagan qatorlar hisobga olinmaydi va sanaladi', () => {
    const rows = [
      { productId: 1, countedQty: 10 },
      { productId: 2, countedQty: null },
      { productId: 3, countedQty: null },
    ];
    expect(countUncounted(rows)).toBe(2);
    expect(buildInventoryDiffs(rows, stock)).toHaveLength(1);
  });

  it('sanalmagan qator bo\'lsa — 422 INVENTORY_NOT_COUNTED, details.count', () => {
    const call = () => assertAllCounted([{ countedQty: 1 }, { countedQty: null }]);
    expect(call).toThrow(AppException);
    try {
      call();
    } catch (error) {
      const ex = error as AppException;
      expect(ex.code).toBe('INVENTORY_NOT_COUNTED');
      expect(ex.details).toEqual({ count: 1 });
    }
  });

  it("hammadan sanalgan bo'lsa xato yo'q", () => {
    expect(() => assertAllCounted([{ countedQty: 0 }, { countedQty: 5 }])).not.toThrow();
  });

  it('ADJUSTMENT faqat farqi noldan boshqa qatorlarga yoziladi', () => {
    const diffs = buildInventoryDiffs(
      [
        { productId: 1, countedQty: 12 },
        { productId: 2, countedQty: 1 },
        { productId: 3, countedQty: 7 },
      ],
      stock,
    );
    expect(planInventoryAdjustments(diffs)).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: -3 },
    ]);
  });

  it("kasr birliklarda yig'indi 0.30000000000000004 bo'lmaydi", () => {
    const diffs = buildInventoryDiffs([{ productId: 1, countedQty: 1.3 }], new Map([[1, 1]]));
    expect(diffs[0].difference).toBe(0.3);
  });
});
