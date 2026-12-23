import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';
import { mergeSaleItems, validateDiscount, validatePayments } from './sale-rules.js';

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

describe('sale-rules.ts', () => {
  describe('mergeSaleItems', () => {
    it("bir xil tovar qatorlarini kasr xatosiz birlashtiradi", () => {
      expect(
        mergeSaleItems([
          { productId: 1, quantity: 0.1 },
          { productId: 2, quantity: 1 },
          { productId: 1, quantity: 0.2 },
        ]),
      ).toEqual([
        { productId: 1, quantity: 0.3 },
        { productId: 2, quantity: 1 },
      ]);
    });
  });

  describe('validateDiscount', () => {
    it('kassir 5% dan katta chegirma bersa 422 DISCOUNT_NOT_ALLOWED', () => {
      expectAppError(
        () =>
          validateDiscount({
            role: Role.CASHIER,
            subtotal: 100_000,
            discountAmount: 6_000,
            discountReason: 'Mijoz',
            cashierMaxDiscountPercent: 5,
          }),
        422,
        ErrorCode.DISCOUNT_NOT_ALLOWED,
      );
    });

    it('kassir 5% chegirma (pastga yaxlitlab) bera oladi', () => {
      expect(() =>
        validateDiscount({
          role: Role.CASHIER,
          subtotal: 99_999,
          discountAmount: 4_999,
          discountReason: 'Doimiy mijoz',
          cashierMaxDiscountPercent: 5,
        }),
      ).not.toThrow();

      expectAppError(
        () =>
          validateDiscount({
            role: Role.CASHIER,
            subtotal: 99_999,
            discountAmount: 5_000,
            discountReason: 'Doimiy mijoz',
            cashierMaxDiscountPercent: 5,
          }),
        422,
        ErrorCode.DISCOUNT_NOT_ALLOWED,
      );
    });

    it('menejer 6 000 chegirma bera oladi', () => {
      expect(() =>
        validateDiscount({
          role: Role.MANAGER,
          subtotal: 100_000,
          discountAmount: 6_000,
          discountReason: 'Aksiya',
          cashierMaxDiscountPercent: 5,
        }),
      ).not.toThrow();
    });

    it("sababsiz chegirma 422 DISCOUNT_NOT_ALLOWED", () => {
      expectAppError(
        () =>
          validateDiscount({
            role: Role.OWNER,
            subtotal: 100_000,
            discountAmount: 1_000,
            discountReason: '   ',
            cashierMaxDiscountPercent: 5,
          }),
        422,
        ErrorCode.DISCOUNT_NOT_ALLOWED,
      );
    });
  });

  describe('validatePayments', () => {
    it("aralash to'lovni qabul qiladi: 50 000 + 23 500 = 73 500", () => {
      expect(() =>
        validatePayments({
          total: 73_500,
          cash: 50_000,
          card: 23_500,
          transfer: 0,
          debt: 0,
          cashReceived: 50_000,
        }),
      ).not.toThrow();
    });

    it("to'lovlar 73 000 != 73 500 bolsa 422 PAYMENT_MISMATCH", () => {
      expectAppError(
        () =>
          validatePayments({
            total: 73_500,
            cash: 50_000,
            card: 23_000,
            transfer: 0,
            debt: 0,
          }),
        422,
        ErrorCode.PAYMENT_MISMATCH,
      );
    });

    it('qarzga mijozsiz sotuv 422 DEBT_REQUIRES_CUSTOMER', () => {
      expectAppError(
        () =>
          validatePayments({
            total: 20_000,
            cash: 0,
            card: 0,
            transfer: 0,
            debt: 20_000,
          }),
        422,
        ErrorCode.DEBT_REQUIRES_CUSTOMER,
      );
    });

    it("mijoz bergan naqd kam bo'lsa 422 PAYMENT_MISMATCH", () => {
      expectAppError(
        () =>
          validatePayments({
            total: 50_000,
            cash: 50_000,
            card: 0,
            transfer: 0,
            debt: 0,
            cashReceived: 40_000,
          }),
        422,
        ErrorCode.PAYMENT_MISMATCH,
      );
    });
  });
});
