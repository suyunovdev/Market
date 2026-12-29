import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';

/**
 * T-59: onlayn buyurtma holatlari va o'tishlari — arxitektura.md 7.11.
 * Sof funksiyalar: bazaga tegmaydi, shuning uchun test qilish oson.
 */

export const OrderStatus = {
  NEW: 'NEW',
  CONFIRMED: 'CONFIRMED',
  READY: 'READY',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;
export type OrderStatus = (typeof OrderStatus)[keyof typeof OrderStatus];

export const ALL_ORDER_STATUSES: OrderStatus[] = Object.values(OrderStatus);

/**
 * Ruxsat etilgan o'tishlar — BIR joyda jadval ko'rinishida.
 * Yangi o'tish kerak bo'lsa faqat shu jadvalga qo'shiladi, if-else o'zgarmaydi.
 */
export const ORDER_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  NEW: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  CONFIRMED: [OrderStatus.READY, OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  READY: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
  COMPLETED: [],
  CANCELLED: [],
};

/** Panel orqali `POST /orders/:id/status` berilishi mumkin bo'lgan holatlar. */
export const PANEL_TARGET_STATUSES: readonly OrderStatus[] = [
  OrderStatus.CONFIRMED,
  OrderStatus.READY,
  OrderStatus.CANCELLED,
];

export function canTransitionOrder(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_TRANSITIONS[from].includes(to);
}

/** Taqiqlangan o'tish → 422 INVALID_STATUS_TRANSITION. */
export function assertOrderTransition(from: OrderStatus, to: OrderStatus): void {
  if (!canTransitionOrder(from, to)) {
    throw new AppException(
      ErrorCode.INVALID_STATUS_TRANSITION,
      HttpStatus.UNPROCESSABLE_ENTITY,
      `Buyurtmani ${from} dan ${to} ga o'tkazib bo'lmaydi`,
      { from, to, allowed: ORDER_TRANSITIONS[from] },
    );
  }
}

/** O'tish qoldiqqa qanday ta'sir qiladi: band qilish, bo'shatish yoki yo'q. */
export type StockEffect = 'reserve' | 'release' | 'none';

export function stockEffectOf(from: OrderStatus, to: OrderStatus): StockEffect {
  if (to === OrderStatus.CONFIRMED) {
    return 'reserve';
  }
  const wasReserved = from === OrderStatus.CONFIRMED || from === OrderStatus.READY;
  if (to === OrderStatus.CANCELLED && wasReserved) {
    return 'release';
  }
  return 'none';
}

/** Bekor qilishda sabab majburiy: bo'sh joylarsiz 3–200 belgi. */
export function normalizeCancelReason(reason: string | undefined | null): string {
  const clean = (reason ?? '').trim();
  if (clean.length < 3 || clean.length > 200) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Bekor qilish sababi 3 dan 200 gacha belgi bo'lishi kerak",
      { fields: [{ field: 'reason', message: '3–200 belgi' }] },
    );
  }
  return clean;
}

export type OrderTimeField = 'confirmedAt' | 'readyAt' | 'completedAt' | 'cancelledAt';

/** Har holat o'z vaqt maydoniga ega bo'ladi (7.11). */
export const STATUS_TIME_FIELD: Record<OrderStatus, OrderTimeField | null> = {
  NEW: null,
  CONFIRMED: 'confirmedAt',
  READY: 'readyAt',
  COMPLETED: 'completedAt',
  CANCELLED: 'cancelledAt',
};

/** `POST /orders/:id/status` uchun: o'tish + sabab + qoldiq ta'siri bir joyda. */
export function planStatusChange(
  from: OrderStatus,
  to: OrderStatus,
  reason?: string | null,
): { effect: StockEffect; reason: string | null; timeField: OrderTimeField | null } {
  if (!PANEL_TARGET_STATUSES.includes(to)) {
    throw new AppException(
      ErrorCode.INVALID_STATUS_TRANSITION,
      HttpStatus.UNPROCESSABLE_ENTITY,
      `${to} holatiga faqat "Topshirish" (complete) orqali o'tiladi`,
      { from, to, allowed: ORDER_TRANSITIONS[from] },
    );
  }
  assertOrderTransition(from, to);
  return {
    effect: stockEffectOf(from, to),
    reason: to === OrderStatus.CANCELLED ? normalizeCancelReason(reason) : null,
    timeField: STATUS_TIME_FIELD[to],
  };
}
