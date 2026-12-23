import { describe, expect, it } from 'vitest';
import { calculateCashDifference, calculateExpectedCash } from './shift-cash.js';

describe('shift-cash.ts', () => {
  it('TZ jadvali boyicha kutilgan naqdni togri hisoblaydi', () => {
    const expectedCash = calculateExpectedCash({
      openingCash: 100_000,
      cashSales: 250_000,
      cashReturns: 20_000,
      cashCustomerPayments: 50_000,
      cashExpenses: 30_000,
      cashSupplierPayments: 40_000,
    });

    expect(expectedCash).toBe(310_000);
  });

  it("faqat boshlang'ich naqd bo'lsa o'shani qaytaradi", () => {
    expect(
      calculateExpectedCash({
        openingCash: 50_000,
        cashSales: 0,
        cashReturns: 0,
        cashCustomerPayments: 0,
        cashExpenses: 0,
        cashSupplierPayments: 0,
      }),
    ).toBe(50_000);
  });

  it("farqni to'g'ri hisoblaydi (kamomad manfiy)", () => {
    expect(calculateCashDifference(310_000, 310_000)).toBe(0);
    expect(calculateCashDifference(305_000, 310_000)).toBe(-5_000);
    expect(calculateCashDifference(320_000, 310_000)).toBe(10_000);
  });
});
