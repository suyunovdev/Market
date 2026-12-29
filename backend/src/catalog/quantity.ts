import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { Unit } from './dto/index.js';

/**
 * Miqdor birlikka mos keladimi (arxitektura.md 7.3, TZ T-14).
 * PIECE — faqat butun son (dona bo'linmaydi).
 * KG, LITER, METER — kasr bo'lishi mumkin, lekin 3 xonadan ko'p emas (1.255 kg — ok).
 * TODO: T-06 (Muhammadali) dagi `assertQuantity` kelgach — shu faylni almashtiramiz.
 */
export function isQuantityValid(unit: Unit, value: number): boolean {
  if (!Number.isFinite(value) || value < 0) return false;
  if (unit === Unit.PIECE) return Number.isInteger(value);
  const scaled = value * 1000;
  return Math.abs(scaled - Math.round(scaled)) < 1e-9;
}

/** Mos kelmasa — 422 INVALID_QUANTITY (api.md 2-bo'lim). */
export function assertQuantityValid(unit: Unit, value: number, field: string): void {
  if (!isQuantityValid(unit, value)) {
    throw new AppException(
      ErrorCode.INVALID_QUANTITY,
      HttpStatus.UNPROCESSABLE_ENTITY,
      unit === Unit.PIECE
        ? `${field} dona (PIECE) uchun butun son bo'lishi kerak`
        : `${field} manfiy bo'lmasligi va 3 xonadan ko'p kasr qismi bo'lmasligi kerak`,
      { field, unit, value },
    );
  }
}
