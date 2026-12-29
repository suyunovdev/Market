/**
 * Kassa smenasi naqd hisobi (T-30) — React'siz sof funksiyalar.
 * Formula: arxitektura.md 7.5 va T-15 (PR #97) `shift-cash.ts` bilan bir xil.
 */

export const DENOMINATIONS = [
  200_000,
  100_000,
  50_000,
  20_000,
  10_000,
  5_000,
  2_000,
  1_000,
] as const;

export type Denomination = (typeof DENOMINATIONS)[number];
export type DenominationCounts = Partial<Record<Denomination, number>>;

export interface ExpectedCashInput {
  openingCash: number;
  cashSales: number;
  cashReturns: number;
  cashCustomerPayments: number;
  cashExpenses: number;
  cashSupplierPayments: number;
}

/** Kupyuralar sonidan jami naqd pulni hisoblaydi: Σ (nominal × soni). */
export function countCashTotal(counts: DenominationCounts): number {
  return DENOMINATIONS.reduce((sum, value) => {
    const qty = counts[value] ?? 0;
    const safeQty = Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 0;
    return sum + value * safeQty;
  }, 0);
}

/** Kutilgan naqd (arxitektura.md 7.5). */
export function calculateExpectedCash(input: ExpectedCashInput): number {
  return (
    input.openingCash +
    input.cashSales -
    input.cashReturns +
    input.cashCustomerPayments -
    input.cashExpenses -
    input.cashSupplierPayments
  );
}

/** Farq: manfiy — kamomad, musbat — ortiqcha, 0 — teng. */
export function calculateCashDifference(closingCash: number, expectedCash: number): number {
  return closingCash - expectedCash;
}

/** API xatosi `SHIFT_REQUIRED` ekanini tekshiradi (istalgan joyda smena oynasiga yo'naltirish uchun). */
export function isShiftRequiredError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  const err = error as { code?: unknown; response?: { data?: { code?: unknown } } };
  return err.code === 'SHIFT_REQUIRED' || err.response?.data?.code === 'SHIFT_REQUIRED';
}
