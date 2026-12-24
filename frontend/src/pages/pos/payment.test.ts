import { describe, expect, it } from 'vitest';
import {
  canConfirmPayment,
  changeAmount,
  createIdempotencyKey,
  mapSaleErrorMessage,
  quickCashAmounts,
  remainingAmount,
} from './payment';

describe('to\'lov oynasi hisobi (T-37)', () => {
  it('aralash to\'lovda qoldiq summa va qaytimni to\'g\'ri hisoblaydi', () => {
    const payments = { cash: 50_000, card: 23_500, transfer: 0, debt: 0 };
    expect(remainingAmount(73_500, payments)).toBe(0);
    expect(changeAmount(50_000, 100_000)).toBe(50_000);
    expect(changeAmount(50_000, 40_000)).toBe(0);
    expect(changeAmount(0, 100_000)).toBe(0);
  });

  it('73 500 so\'m uchun tez tugmalar: aniq va yaxlitlangan summalar', () => {
    expect(quickCashAmounts(73_500)).toEqual([73_500, 75_000, 80_000, 100_000]);
  });

  it('qarzga to\'lov faqat mijoz tanlanganda va qoldiq 0 bo\'lganda ruxsat etiladi', () => {
    const debtOnly = { cash: 0, card: 0, transfer: 0, debt: 50_000 };
    expect(
      canConfirmPayment({ total: 50_000, payments: debtOnly, cashReceived: 0, hasCustomer: false }),
    ).toBe(false);
    expect(
      canConfirmPayment({ total: 50_000, payments: debtOnly, cashReceived: 0, hasCustomer: true }),
    ).toBe(true);
    expect(
      canConfirmPayment({
        total: 50_000,
        payments: debtOnly,
        cashReceived: 0,
        hasCustomer: true,
        allowDebt: false,
      }),
    ).toBe(false);
  });

  it('naqd kam berilgan yoki qoldiq 0 bo\'lmaganda tasdiqlash bloklanadi', () => {
    expect(
      canConfirmPayment({
        total: 50_000,
        payments: { cash: 50_000, card: 0, transfer: 0, debt: 0 },
        cashReceived: 40_000,
        hasCustomer: false,
      }),
    ).toBe(false);
    expect(
      canConfirmPayment({
        total: 50_000,
        payments: { cash: 20_000, card: 0, transfer: 0, debt: 0 },
        cashReceived: 20_000,
        hasCustomer: false,
      }),
    ).toBe(false);
  });

  it('Idempotency-Key noyob UUID yaratadi va xato kodlarini o\'zbekchaga o\'giradi', () => {
    expect(createIdempotencyKey()).not.toBe(createIdempotencyKey());
    expect(mapSaleErrorMessage({ response: { data: { code: 'DEBT_LIMIT_EXCEEDED' } } })).toContain(
      'qarz limiti',
    );
    expect(mapSaleErrorMessage({ code: 'ERR_NETWORK' })).toBe("Internet yo'q. Qayta urinish");
  });
});
