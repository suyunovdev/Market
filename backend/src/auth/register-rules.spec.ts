import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from '../common/errors.js';
import {
  DEFAULT_EXPENSE_CATEGORIES,
  computeTrialExpiry,
  validateRegisterInput,
} from './register-rules.js';

function expectBadRequest(fn: () => void): void {
  try {
    fn();
    expect.unreachable('400 VALIDATION_ERROR tashlanishi kerak edi');
  } catch (error) {
    expect(error).toBeInstanceOf(AppException);
    const appError = error as AppException;
    expect(appError.getStatus()).toBe(400);
    expect(appError.code).toBe(ErrorCode.VALIDATION_ERROR);
  }
}

describe('register-rules.ts', () => {
  it("5 ta standart xarajat toifasini o'z ichiga oladi", () => {
    expect(DEFAULT_EXPENSE_CATEGORIES).toEqual([
      'Ijara',
      'Kommunal',
      'Oylik',
      'Transport',
      'Boshqa',
    ]);
  });

  it("to'g'ri ma'lumotlarni normallashtiradi", () => {
    const result = validateRegisterInput({
      storeName: '  Baraka market  ',
      fullName: '  Aziz Karimov  ',
      phone: '90 123 45 67',
      password: 'StrongPassword1!',
    });

    expect(result).toEqual({
      storeName: 'Baraka market',
      fullName: 'Aziz Karimov',
      phone: '+998901234567',
      password: 'StrongPassword1!',
    });
  });

  it("noto'g'ri telefonni 400 VALIDATION_ERROR bilan rad etadi", () => {
    expectBadRequest(() =>
      validateRegisterInput({
        storeName: 'Baraka',
        fullName: 'Aziz',
        phone: '12345',
        password: 'StrongPassword1!',
      }),
    );
  });

  it('parol telefon bilan bir xil bolsa 400 VALIDATION_ERROR qaytaradi', () => {
    expectBadRequest(() =>
      validateRegisterInput({
        storeName: 'Baraka',
        fullName: 'Aziz',
        phone: '+998901234567',
        password: '+998901234567',
      }),
    );
  });

  it("14 kunlik sinov muddatini to'g'ri hisoblaydi", () => {
    const now = new Date('2026-12-30T05:00:00.000Z');
    expect(computeTrialExpiry(now, 14).toISOString()).toBe('2027-01-13T05:00:00.000Z');
  });
});
