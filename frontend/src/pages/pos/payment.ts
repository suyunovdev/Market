/**
 * Kassa to'lov oynasi hisobi va xato xabarlari (T-37).
 * Shartnoma: docs/api.md 4.7 (`POST /api/sales`) va T-33 (PR #98).
 */

export type PaymentKind = 'cash' | 'card' | 'transfer' | 'debt';

export interface PaymentSplit {
  cash: number;
  card: number;
  transfer: number;
  debt: number;
}

export const EMPTY_PAYMENTS: PaymentSplit = { cash: 0, card: 0, transfer: 0, debt: 0 };

export function sumPayments(p: PaymentSplit): number {
  return p.cash + p.card + p.transfer + p.debt;
}

/** To'lanishi qolgan summa (0 bo'lsagina tasdiqlash mumkin). */
export function remainingAmount(total: number, p: PaymentSplit): number {
  return total - sumPayments(p);
}

/** Qaytim: faqat berilgan naqd kerakli naqddan oshganda. */
export function changeAmount(cashDue: number, cashReceived: number): number {
  if (cashDue <= 0) return 0;
  return Math.max(0, cashReceived - cashDue);
}

/**
 * Naqd to'lov uchun tez tugmalar:
 * masalan, 73 500 -> [73500, 75000, 80000, 100000].
 */
export function quickCashAmounts(total: number): number[] {
  if (total <= 0) return [];
  const candidates = new Set<number>([Math.round(total)]);
  for (const step of [5_000, 10_000, 20_000, 50_000, 100_000]) {
    const rounded = Math.ceil(total / step) * step;
    if (rounded > total) candidates.add(rounded);
  }
  return Array.from(candidates).sort((a, b) => a - b).slice(0, 4);
}

export function canConfirmPayment(input: {
  total: number;
  payments: PaymentSplit;
  cashReceived: number;
  hasCustomer: boolean;
  allowDebt?: boolean;
}): boolean {
  const { total, payments, cashReceived, hasCustomer, allowDebt = true } = input;
  if (total <= 0) return false;
  if (payments.cash < 0 || payments.card < 0 || payments.transfer < 0 || payments.debt < 0) {
    return false;
  }
  if (remainingAmount(total, payments) !== 0) return false;
  if (payments.debt > 0 && (!allowDebt || !hasCustomer)) return false;
  if (payments.cash > 0 && cashReceived < payments.cash) return false;
  return true;
}

/** Har to'lov oynasi ochilganda bitta UUID — tarmoq uzilib qayta yuborilganda o'sha kalit ishlatiladi. */
export function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `pos-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/** Backend xato kodini kassirga tushunarli o'zbekcha matnga aylantiradi. */
export function mapSaleErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return "Sotuvni saqlashda xatolik yuz berdi. Qayta urinib ko'ring.";
  }
  const err = error as {
    code?: unknown;
    message?: unknown;
    response?: { data?: { code?: unknown; message?: unknown } };
  };
  const code = err.response?.data?.code ?? err.code;
  const serverMsg = err.response?.data?.message;

  if (code === 'INSUFFICIENT_STOCK') {
    return typeof serverMsg === 'string' && serverMsg ? serverMsg : 'Qoldiq yetarli emas.';
  }
  if (code === 'DEBT_LIMIT_EXCEEDED') return 'Mijozning qarz limiti oshib ketdi.';
  if (code === 'DEBT_REQUIRES_CUSTOMER') return 'Qarzga sotish uchun avval mijoz tanlang.';
  if (code === 'DISCOUNT_NOT_ALLOWED') return 'Chegirma chegarasi oshdi yoki sabab kiritilmagan.';
  if (code === 'PAYMENT_MISMATCH') return "To'lovlar yig'indisi jami summaga teng emas.";
  if (code === 'SHIFT_REQUIRED') return 'Avval kassa smenasini oching.';
  if (code === 'ERR_NETWORK' || code === 'NETWORK_ERROR') {
    return "Internet yo'q. Qayta urinish";
  }
  return typeof serverMsg === 'string' && serverMsg
    ? serverMsg
    : "Internet yo'q yoki server javob bermadi. Qayta urinish.";
}
