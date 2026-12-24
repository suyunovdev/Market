import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';

/**
 * T-32: inventarizatsiya farqlari (arxitektura.md 7.4).
 * Sof hisob-kitob — bazaga tegmaydi, shuning uchun alohida fayl.
 *
 *   expectedQty = yakunlash paytidagi HOZIRGI qoldiq (sanash paytida sotuv bo'lsa ham to'g'ri)
 *   difference  = countedQty − expectedQty
 */
export interface InventoryCountRow {
  productId: number;
  countedQty: number | null;
}

export interface InventoryDiffRow {
  productId: number;
  expectedQty: number;
  countedQty: number;
  /** Musbat — ortiqcha topildi, manfiy — kam chiqdi, 0 — mos. */
  difference: number;
}

/** Nechta qator hali sanalmagan (`countedQty = null`). */
export function countUncounted(rows: Pick<InventoryCountRow, 'countedQty'>[]): number {
  return rows.filter((row) => row.countedQty === null).length;
}

/** Sanalmagan qator bo'lsa — 422 INVENTORY_NOT_COUNTED (`details.count`). */
export function assertAllCounted(rows: Pick<InventoryCountRow, 'countedQty'>[]): void {
  const count = countUncounted(rows);
  if (count > 0) {
    throw new AppException(
      ErrorCode.INVENTORY_NOT_COUNTED,
      HttpStatus.UNPROCESSABLE_ENTITY,
      `${count} ta tovar hali sanalmagan`,
      { count },
    );
  }
}

/**
 * Har qator uchun farqni hisoblaydi.
 * `stockByProduct` — hozirgi qoldiqlar (productId → quantity). Qoldiq topilmasa — 0.
 */
export function buildInventoryDiffs(
  rows: InventoryCountRow[],
  stockByProduct: ReadonlyMap<number, number>,
): InventoryDiffRow[] {
  return rows
    .filter((row): row is { productId: number; countedQty: number } => row.countedQty !== null)
    .map((row) => {
      const expectedQty = stockByProduct.get(row.productId) ?? 0;
      return {
        productId: row.productId,
        expectedQty,
        countedQty: row.countedQty,
        difference: round3(row.countedQty - expectedQty),
      };
    });
}

/** Farqi noldan boshqa qatorlar — faqat ularga ADJUSTMENT harakati yoziladi. */
export function planInventoryAdjustments(
  diffs: InventoryDiffRow[],
): { productId: number; quantity: number }[] {
  return diffs
    .filter((row) => row.difference !== 0)
    .map((row) => ({ productId: row.productId, quantity: row.difference }));
}

/** KG kabi kasr birliklarda 0.1 + 0.2 = 0.30000000000000004 bo'lmasligi uchun. */
function round3(value: number): number {
  return Math.round(value * 1000) / 1000;
}
