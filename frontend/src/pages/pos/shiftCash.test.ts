import { describe, expect, it } from 'vitest';
import {
  calculateCashDifference,
  calculateExpectedCash,
  countCashTotal,
  isShiftRequiredError,
} from './shiftCash';

describe('smena naqd hisobi (T-30)', () => {
  it('kupyura yordamchisi jamini to\'g\'ri hisoblaydi', () => {
    expect(
      countCashTotal({
        200_000: 2,
        100_000: 1,
        50_000: 3,
        10_000: 4,
        1_000: 5,
      }),
    ).toBe(695_000);
  });

  it('bo\'sh yoki manfiy/kasr qiymatlarni xavfsiz e\'tiborsiz qoldiradi', () => {
    expect(countCashTotal({})).toBe(0);
    expect(countCashTotal({ 50_000: -2, 20_000: 1.9, 10_000: Number.NaN })).toBe(20_000);
  });

  it('kutilgan naqd va farqni (kamomad, ortiqcha, teng) to\'g\'ri hisoblaydi', () => {
    const expected = calculateExpectedCash({
      openingCash: 100_000,
      cashSales: 250_000,
      cashReturns: 20_000,
      cashCustomerPayments: 30_000,
      cashExpenses: 40_000,
      cashSupplierPayments: 10_000,
    });
    expect(expected).toBe(310_000);
    expect(calculateCashDifference(310_000, expected)).toBe(0);
    expect(calculateCashDifference(305_000, expected)).toBe(-5_000);
    expect(calculateCashDifference(320_000, expected)).toBe(10_000);
  });

  it('SHIFT_REQUIRED xatosini to\'g\'ri aniqlaydi', () => {
    expect(isShiftRequiredError({ code: 'SHIFT_REQUIRED' })).toBe(true);
    expect(isShiftRequiredError({ response: { data: { code: 'SHIFT_REQUIRED' } } })).toBe(true);
    expect(isShiftRequiredError({ code: 'NOT_FOUND' })).toBe(false);
    expect(isShiftRequiredError(null)).toBe(false);
  });
});
