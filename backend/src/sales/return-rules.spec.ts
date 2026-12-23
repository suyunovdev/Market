import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';
import {
  assertDebtRefundAllowed,
  assertReturnPermission,
  assertReturnQuantity,
  calculateReturnLineAmount,
} from './return-rules.js';

function expectAppError(fn: () => void, status: number, code: string): void {
  try {
    fn();
    expect.unreachable(`Kutilgan xato chiqmadi: ${code}`);
  } catch (error) {
    expect(error).toBeInstanceOf(AppException);
    const appError = error as AppException;
    expect(appError.getStatus()).toBe(status);
    expect(appError.code).toBe(code);
  }
}

describe('return-rules.ts', () => {
  describe('calculateReturnLineAmount', () => {
    it('chegirmasiz sotuv: 3 dona × 10 000 dan 1 tasi = 10 000', () => {
      expect(
        calculateReturnLineAmount({
          itemAmount: 30_000,
          soldQty: 3,
          returnQty: 1,
          saleSubtotal: 30_000,
          saleTotal: 30_000,
          deliveryFee: 0,
        }),
      ).toBe(10_000);
    });

    it('chegirmali sotuv: subtotal 100 000, chegirma 10 000, qator 40 000 yarmi = 18 000', () => {
      expect(
        calculateReturnLineAmount({
          itemAmount: 40_000,
          soldQty: 2,
          returnQty: 1,
          saleSubtotal: 100_000,
          saleTotal: 90_000,
          deliveryFee: 0,
        }),
      ).toBe(18_000);
    });
  });

  describe('assertReturnQuantity', () => {
    it("avval 2 qaytgan, sotilgan 3, yana 2 -> 422 RETURN_EXCEEDS_SOLD", () => {
      expectAppError(() => assertReturnQuantity(3, 2, 2), 422, ErrorCode.RETURN_EXCEEDS_SOLD);
    });

    it("qolgan miqdorni qaytarishga ruxsat beradi", () => {
      expect(() => assertReturnQuantity(3, 2, 1)).not.toThrow();
    });
  });

  describe('assertReturnPermission', () => {
    it('kassir kechagi smenadagi sotuvni qaytara olmaydi', () => {
      expectAppError(
        () =>
          assertReturnPermission({
            role: Role.CASHIER,
            saleShiftId: 1,
            currentShiftId: 2,
            saleCreatedAt: new Date('2027-01-13T10:00:00.000Z'),
            now: new Date('2027-01-14T10:00:00.000Z'),
            returnDays: 30,
          }),
        422,
        ErrorCode.RETURN_PERIOD_EXPIRED,
      );
    });

    it('menejer 30 kundan oshgan sotuvni qaytara olmaydi', () => {
      expectAppError(
        () =>
          assertReturnPermission({
            role: Role.MANAGER,
            saleShiftId: 1,
            currentShiftId: null,
            saleCreatedAt: new Date('2026-12-01T10:00:00.000Z'),
            now: new Date('2027-01-14T10:00:00.000Z'),
            returnDays: 30,
          }),
        422,
        ErrorCode.RETURN_PERIOD_EXPIRED,
      );
    });
  });

  describe('assertDebtRefundAllowed', () => {
    it('DEBT usulida qarz 5 000 < 10 000 bolsa 422 PAYMENT_EXCEEDS_DEBT', () => {
      expectAppError(
        () => assertDebtRefundAllowed(10, 5_000, 10_000),
        422,
        ErrorCode.PAYMENT_EXCEEDS_DEBT,
      );
    });

    it('mijoz qarzi yetarli bolsa ruxsat beradi', () => {
      expect(() => assertDebtRefundAllowed(10, 15_000, 10_000)).not.toThrow();
    });
  });
});
