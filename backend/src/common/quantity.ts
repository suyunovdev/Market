import { HttpStatus } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';
import { AppException, ErrorCode } from './errors.js';

/** docs/api.md, 3-bo'lim (T-05 dan keyin Prisma Unit enum bilan bir xil qiymatlar). */
export type Unit = 'PIECE' | 'KG' | 'LITER' | 'METER';

const MAX_QUANTITY = 99_999;

/**
 * Birlik bo'yicha miqdorni tekshiradi (arxitektura.md, 7.3):
 * - 0 < qty <= 99 999
 * - PIECE — faqat butun son
 * - KG, LITER, METER — verguldan keyin ko'pi bilan 3 xona
 */
export function assertQuantity(unit: Unit, qty: Prisma.Decimal | number): void {
  let decimal: Prisma.Decimal;
  try {
    decimal = qty instanceof Prisma.Decimal ? qty : new Prisma.Decimal(qty);
  } catch {
    throw new AppException(
      ErrorCode.INVALID_QUANTITY,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Miqdor noto'g'ri formatda",
    );
  }

  if (!decimal.isFinite() || decimal.lte(0) || decimal.gt(MAX_QUANTITY)) {
    throw new AppException(
      ErrorCode.INVALID_QUANTITY,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Miqdor 0 dan katta va 99 999 dan oshmasligi kerak",
    );
  }

  if (unit === 'PIECE' && !decimal.isInteger()) {
    throw new AppException(
      ErrorCode.INVALID_QUANTITY,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Dona birligidagi tovar miqdori butun son bo'lishi kerak",
    );
  }

  if (unit !== 'PIECE' && decimal.decimalPlaces() > 3) {
    throw new AppException(
      ErrorCode.INVALID_QUANTITY,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Miqdor verguldan keyin ko'pi bilan 3 xona bo'lishi mumkin",
    );
  }
}

/** Prisma.Decimal qiymatini API javobi uchun oddiy songa aylantiradi. */
export function toNumber(decimal: Prisma.Decimal): number {
  return decimal.toNumber();
}

/** Oddiy sonni Prisma.Decimal ga aylantiradi. */
export function toDecimal(value: number): Prisma.Decimal {
  return new Prisma.Decimal(value);
}
