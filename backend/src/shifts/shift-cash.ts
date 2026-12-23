export interface ExpectedCashInput {
  openingCash: number;
  cashSales: number;
  cashReturns: number;
  cashCustomerPayments: number;
  cashExpenses: number;
  cashSupplierPayments: number;
}

/**
 * Smenadagi kutilgan naqd pul (arxitektura.md, 7.5):
 * openingCash + naqd sotuv - naqd qaytarish + naqd qarz to'lovi
 * - naqd xarajat (bekor qilinmagan) - yetkazib beruvchiga naqd to'lov.
 * T-60 smena hisoboti ham shu funksiyani ishlatadi.
 */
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

/** Smena yopishdagi farq (kamomad manfiy). */
export function calculateCashDifference(closingCash: number, expectedCash: number): number {
  return closingCash - expectedCash;
}
