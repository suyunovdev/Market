import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';

const MS_PER_DAY = 86_400_000;

export interface ReturnLineAmountInput {
  itemAmount: number;
  soldQty: number;
  returnQty: number;
  saleSubtotal: number;
  saleTotal: number;
  deliveryFee: number;
}

export interface ReturnPermissionInput {
  role: Role;
  saleShiftId: number;
  currentShiftId: number | null;
  saleCreatedAt: Date;
  now: Date;
  returnDays: number;
}

/**
 * Chegirma ulushi bilan qaytarish summasi (arxitektura.md, 7.7), pastga yaxlitlanadi:
 * floor(itemAmount * (returnQty / soldQty) * (saleTotal - deliveryFee) / saleSubtotal).
 * BigInt bilan aniq butun bo'lish ishlatiladi (Float xatosiz).
 */
export function calculateReturnLineAmount(input: ReturnLineAmountInput): number {
  const { itemAmount, soldQty, returnQty, saleSubtotal, saleTotal, deliveryFee } = input;
  if (saleSubtotal <= 0 || soldQty <= 0) {
    return 0;
  }

  const returnMilli = BigInt(Math.round(returnQty * 1000));
  const soldMilli = BigInt(Math.round(soldQty * 1000));
  const netSaleTotal = BigInt(saleTotal - deliveryFee);
  const numerator = BigInt(itemAmount) * returnMilli * netSaleTotal;
  const denominator = soldMilli * BigInt(saleSubtotal);
  if (numerator <= 0n || denominator <= 0n) {
    return 0;
  }

  return Number(numerator / denominator);
}

/** Qaytariladigan miqdor qoldiq sotilgandan oshmasligini tekshiradi. */
export function assertReturnQuantity(
  soldQty: number,
  alreadyReturnedQty: number,
  returnQty: number,
): void {
  const soldMilli = Math.round(soldQty * 1000);
  const returnedMilli = Math.round(alreadyReturnedQty * 1000);
  const requestedMilli = Math.round(returnQty * 1000);

  if (requestedMilli <= 0 || requestedMilli > soldMilli - returnedMilli) {
    throw new AppException(
      ErrorCode.RETURN_EXCEEDS_SOLD,
      HttpStatus.UNPROCESSABLE_ENTITY,
      'Qaytarish miqdori sotilgan miqdordan oshib ketdi',
    );
  }
}

/** Qaytarish huquqi va muddatini tekshiradi (arxitektura.md, 7.7). */
export function assertReturnPermission(input: ReturnPermissionInput): void {
  const { role, saleShiftId, currentShiftId, saleCreatedAt, now, returnDays } = input;

  if (role === Role.CASHIER) {
    if (currentShiftId === null || saleShiftId !== currentShiftId) {
      throw new AppException(
        ErrorCode.RETURN_PERIOD_EXPIRED,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Kassir faqat joriy ochiq smenasidagi sotuvni qaytara oladi',
      );
    }
    return;
  }

  const ageMs = now.getTime() - saleCreatedAt.getTime();
  if (ageMs > returnDays * MS_PER_DAY) {
    throw new AppException(
      ErrorCode.RETURN_PERIOD_EXPIRED,
      HttpStatus.UNPROCESSABLE_ENTITY,
      `Qaytarish muddati (${returnDays} kun) o'tgan`,
    );
  }
}

/** DEBT usuli bilan qaytarish uchun mijoz va yetarli qarz mavjudligini tekshiradi. */
export function assertDebtRefundAllowed(
  customerId: number | null,
  customerDebt: number,
  refundAmount: number,
): void {
  if (customerId === null) {
    throw new AppException(
      ErrorCode.DEBT_REQUIRES_CUSTOMER,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Qarzdan ayirish uchun sotuvda mijoz bo'lishi kerak",
    );
  }

  if (customerDebt < refundAmount) {
    throw new AppException(
      ErrorCode.PAYMENT_EXCEEDS_DEBT,
      HttpStatus.UNPROCESSABLE_ENTITY,
      `Mijozning qarzi (${customerDebt}) qaytarish summasidan (${refundAmount}) kam`,
    );
  }
}
