import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';

export interface SaleItemInput {
  productId: number;
  quantity: number;
}

export interface DiscountCheckInput {
  role: Role;
  subtotal: number;
  discountAmount: number;
  discountReason?: string;
  cashierMaxDiscountPercent: number;
}

export interface PaymentCheckInput {
  total: number;
  cash: number;
  card: number;
  transfer: number;
  debt: number;
  cashReceived?: number;
  customerId?: number;
}

/**
 * Bitta tovar bir necha qatorda kelsa, miqdorini birlashtiradi.
 * T-06 merge bo'lgach Prisma.Decimal bilan almashtiriladi.
 */
export function mergeSaleItems(items: readonly SaleItemInput[]): SaleItemInput[] {
  const byProduct = new Map<number, number>();
  for (const item of items) {
    const currentMilli = byProduct.get(item.productId) ?? 0;
    const addMilli = Math.round(item.quantity * 1000);
    byProduct.set(item.productId, currentMilli + addMilli);
  }
  return Array.from(byProduct.entries()).map(([productId, milli]) => ({
    productId,
    quantity: milli / 1000,
  }));
}

/**
 * Chegirma chegarasi va sababini tekshiradi (arxitektura.md, 7.6).
 * T-06 merge bo'lgach `percentOf` ishlatiladi; hozircha BigInt bilan aniq pastga yaxlitlash.
 */
export function validateDiscount(input: DiscountCheckInput): void {
  const { role, subtotal, discountAmount, discountReason, cashierMaxDiscountPercent } = input;

  if (discountAmount < 0) {
    throw new AppException(
      ErrorCode.DISCOUNT_NOT_ALLOWED,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Chegirma manfiy bo'lishi mumkin emas",
    );
  }

  if (discountAmount === 0) {
    return;
  }

  if (!discountReason?.trim()) {
    throw new AppException(
      ErrorCode.DISCOUNT_NOT_ALLOWED,
      HttpStatus.UNPROCESSABLE_ENTITY,
      'Chegirma uchun sabab kiritilishi majburiy',
    );
  }

  const maxAllowed =
    role === Role.CASHIER
      ? Number((BigInt(subtotal) * BigInt(cashierMaxDiscountPercent)) / 100n)
      : subtotal;

  if (discountAmount > maxAllowed) {
    throw new AppException(
      ErrorCode.DISCOUNT_NOT_ALLOWED,
      HttpStatus.UNPROCESSABLE_ENTITY,
      `Chegirma ruxsat etilgan chegaradan oshdi (maksimum: ${maxAllowed})`,
    );
  }
}

/**
 * To'lovlar yig'indisi, qaytim va qarz shartlarini tekshiradi (arxitektura.md, 7.6).
 */
export function validatePayments(input: PaymentCheckInput): void {
  const { total, cash, card, transfer, debt, cashReceived, customerId } = input;

  if (cash < 0 || card < 0 || transfer < 0 || debt < 0) {
    throw new AppException(
      ErrorCode.PAYMENT_MISMATCH,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "To'lov summalari manfiy bo'lishi mumkin emas",
    );
  }

  const paid = cash + card + transfer + debt;
  if (paid !== total) {
    throw new AppException(
      ErrorCode.PAYMENT_MISMATCH,
      HttpStatus.UNPROCESSABLE_ENTITY,
      `To'lovlar yig'indisi jami summaga teng emas (${paid} != ${total})`,
    );
  }

  if (cashReceived !== undefined && cashReceived < cash) {
    throw new AppException(
      ErrorCode.PAYMENT_MISMATCH,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Mijoz bergan naqd summa naqd to'lovdan kam",
    );
  }

  if (debt > 0 && !customerId) {
    throw new AppException(
      ErrorCode.DEBT_REQUIRES_CUSTOMER,
      HttpStatus.UNPROCESSABLE_ENTITY,
      'Qarzga sotish uchun mijoz tanlanishi majburiy',
    );
  }
}
