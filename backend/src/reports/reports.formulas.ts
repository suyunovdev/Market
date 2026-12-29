/**
 * T-48: Hisobot formulalari va Toshkent kuni chegaralari.
 *
 * Formulalar (docs/tz/jahongir-backend-4.md, docs/api.md 4.11):
 * - revenue      = Σ (Sale.total - Sale.deliveryFee)             // deliveryFee siz
 * - returns      = Σ SaleReturn.amount
 * - net          = revenue - returns
 * - avgCheck     = salesCount > 0 ? round(revenue / salesCount) : 0
 * - byMethod     = { cash: Σ cashAmount, card: Σ cardAmount, transfer: Σ transferAmount, debt: Σ debtAmount }
 * - costOfGoods  = Σ round(SaleItem.costPrice × quantity) - Σ SaleReturnItem.costAmount
 * - grossProfit  = net - costOfGoods
 * - netProfit    = grossProfit - expenses                        // faqat bekor qilinmagan xarajatlar
 */

import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { tashkentDayRange, toTashkentParts } from '../common/time.js';

export const MAX_REPORT_RANGE_DAYS = 366;

/** Haqiqiy kalendar sana (`YYYY-MM-DD`) ekanligini tekshiradi. */
export function parseStrictDate(dateStr: string, fieldName = 'date'): { year: number; month: number; day: number } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      `${fieldName} sana formati YYYY-MM-DD bo'lishi kerak`,
    );
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      `${fieldName} noto'g'ri kalendar sanasi: ${dateStr}`,
    );
  }
  return { year, month, day };
}

/** Davrni tekshiradi: ikkala sana to'g'ri, from <= to, uzunlik <= 366 kun (ikkalasi ham kiradi). */
export function validateDateRange(from: string, to: string): { dayCount: number } {
  const f = parseStrictDate(from, 'from');
  const t = parseStrictDate(to, 'to');
  const fromMs = Date.UTC(f.year, f.month - 1, f.day);
  const toMs = Date.UTC(t.year, t.month - 1, t.day);

  if (fromMs > toMs) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      'Boshlanish sanasi (from) tugash sanasidan (to) katta bo\'lishi mumkin emas',
    );
  }

  const dayCount = Math.floor((toMs - fromMs) / 86_400_000) + 1;
  if (dayCount > MAX_REPORT_RANGE_DAYS) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      `Hisobot davri ${MAX_REPORT_RANGE_DAYS} kundan oshmasligi kerak (so'ralgan: ${dayCount} kun)`,
    );
  }

  return { dayCount };
}

/** Toshkent kuni oralig'ini [fromUtc, toUtc) yarim-ochiq UTC oralig'iga aylantiradi. */
export function tashkentDateRangeToUtc(from: string, to: string): { fromUtc: Date; toUtc: Date } {
  validateDateRange(from, to);
  return {
    fromUtc: tashkentDayRange(from).from,
    toUtc: tashkentDayRange(to).to,
  };
}

/** `from` dan `to` gacha barcha `YYYY-MM-DD` sanalarini ketma-ket qaytaradi (ikkalasi ham kiradi). */
export function enumerateDates(from: string, to: string): string[] {
  const { dayCount } = validateDateRange(from, to);
  const f = parseStrictDate(from, 'from');
  const result: string[] = [];
  for (let i = 0; i < dayCount; i++) {
    const d = new Date(Date.UTC(f.year, f.month - 1, f.day + i));
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, '0');
    const dd = String(d.getUTCDate()).padStart(2, '0');
    result.push(`${yyyy}-${mm}-${dd}`);
  }
  return result;
}

/** Bugungi Toshkent sanasini `YYYY-MM-DD` ko'rinishida qaytaradi. */
export function getTashkentToday(): string {
  return toTashkentParts(new Date()).date;
}

/** UTC vaqtni Toshkent kuniga (`YYYY-MM-DD`) aylantiradi. */
export function toTashkentDate(utcDate: Date): string {
  return toTashkentParts(utcDate).date;
}

export function calcAvgCheck(revenue: number, salesCount: number): number {
  return salesCount > 0 ? Math.round(revenue / salesCount) : 0;
}

export function calcSaleItemCost(costPrice: number, quantity: number): number {
  return Math.round(costPrice * quantity);
}

/** Miqdorni 3 xona kasrgacha yaxlitlash (Float xatolaridan saqlanish). */
export function roundQuantity(value: number): number {
  return Math.round(value * 1000) / 1000;
}
