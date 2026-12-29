import { describe, expect, it } from 'vitest';
import { AxiosError, type AxiosResponse } from 'axios';
import {
  SHIFT_REQUIRED_MESSAGE,
  canPaySupplier,
  createIdempotencyKey,
  formatSignedAmount,
  getPaymentErrorMessage,
  isShiftRequiredError,
  ledgerTypeLabel,
} from './paymentHelpers';

describe('paymentHelpers (T-53)', () => {
  it('SHIFT_REQUIRED xatosini tushunarli o\'zbekcha xabarga aylantiradi', () => {
    const err = new AxiosError('Unprocessable', 'ERR_BAD_REQUEST', undefined, undefined, {
      status: 422,
      statusText: 'Unprocessable Entity',
      headers: {},
      config: {} as AxiosResponse['config'],
      data: { code: 'SHIFT_REQUIRED', message: 'Ochiq smena kerak' },
    });

    expect(isShiftRequiredError(err)).toBe(true);
    expect(getPaymentErrorMessage(err)).toBe(SHIFT_REQUIRED_MESSAGE);
  });

  it('ishorali summa va daftar yozuvi turlarini to\'g\'ri formatlaydi', () => {
    expect(formatSignedAmount(50000)).toBe("+50 000 so'm");
    expect(formatSignedAmount(-30000)).toBe("−30 000 so'm");
    expect(formatSignedAmount(0)).toBe("0 so'm");
    expect(ledgerTypeLabel('SALE')).toBe('Sotuv');
    expect(ledgerTypeLabel('PAYMENT')).toBe("To'lov");
    expect(ledgerTypeLabel('RECEIPT')).toBe('Kirim');
  });

  it('Idempotency-Key takrorlanmaydi va yetkazib beruvchiga to\'lov huquqi to\'g\'ri', () => {
    const k1 = createIdempotencyKey();
    const k2 = createIdempotencyKey();
    expect(k1.length).toBeGreaterThan(8);
    expect(k1).not.toBe(k2);

    expect(canPaySupplier('OWNER')).toBe(true);
    expect(canPaySupplier('MANAGER')).toBe(true);
    expect(canPaySupplier('CASHIER')).toBe(false);
    expect(canPaySupplier('STOREKEEPER')).toBe(false);
  });
});
