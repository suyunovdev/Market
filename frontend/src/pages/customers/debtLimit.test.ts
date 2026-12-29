import { describe, expect, it } from 'vitest';
import {
  buildCustomerPayload,
  canManageDebtLimit,
  debtLimitToMode,
  modeToDebtLimit,
} from './debtLimit';

describe('debtLimit (T-39)', () => {
  it('rejim va qiymat o\'rtasida to\'g\'ri aylantiradi', () => {
    expect(debtLimitToMode(null)).toEqual({ mode: 'unlimited', amount: undefined });
    expect(debtLimitToMode(0)).toEqual({ mode: 'none', amount: undefined });
    expect(debtLimitToMode(500000)).toEqual({ mode: 'custom', amount: 500000 });

    expect(modeToDebtLimit('unlimited')).toBeNull();
    expect(modeToDebtLimit('none')).toBe(0);
    expect(modeToDebtLimit('custom', 250000)).toBe(250000);
  });

  it('CASHIER qarz limitini ko\'rmaydi va payload ga yubormaydi', () => {
    expect(canManageDebtLimit('CASHIER')).toBe(false);
    expect(canManageDebtLimit('OWNER')).toBe(true);
    expect(canManageDebtLimit('MANAGER')).toBe(true);

    const cashierPayload = buildCustomerPayload(
      'CASHIER',
      { fullName: 'Sardor', phone: '+998901234567' },
      500000,
    );
    expect(cashierPayload).not.toHaveProperty('debtLimit');

    const ownerPayload = buildCustomerPayload(
      'OWNER',
      { fullName: 'Sardor', phone: '+998901234567' },
      500000,
    );
    expect(ownerPayload.debtLimit).toBe(500000);
  });
});
