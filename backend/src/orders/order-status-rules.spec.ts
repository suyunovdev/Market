import { describe, expect, it } from 'vitest';
import { AppException } from '../common/errors.js';
import {
  ALL_ORDER_STATUSES,
  ORDER_TRANSITIONS,
  OrderStatus,
  assertOrderTransition,
  canTransitionOrder,
  normalizeCancelReason,
  planStatusChange,
  stockEffectOf,
} from './order-status-rules.js';

const ALLOWED: [OrderStatus, OrderStatus][] = [
  ['NEW', 'CONFIRMED'],
  ['NEW', 'CANCELLED'],
  ['CONFIRMED', 'READY'],
  ['CONFIRMED', 'COMPLETED'],
  ['CONFIRMED', 'CANCELLED'],
  ['READY', 'COMPLETED'],
  ['READY', 'CANCELLED'],
];

describe('Buyurtma holatlari: ruxsat etilgan o\'tishlar', () => {
  it.each(ALLOWED)('%s → %s ruxsat etilgan', (from, to) => {
    expect(canTransitionOrder(from, to)).toBe(true);
    expect(() => assertOrderTransition(from, to)).not.toThrow();
  });

  it('jadvaldagi barcha o\'tishlar ruxsat etilganlar ro\'yxatiga mos', () => {
    const fromTable: [OrderStatus, OrderStatus][] = [];
    for (const from of ALL_ORDER_STATUSES) {
      for (const to of ORDER_TRANSITIONS[from]) {
        fromTable.push([from, to]);
      }
    }
    expect(fromTable.sort()).toEqual([...ALLOWED].sort());
  });
});

describe('Buyurtma holatlari: taqiqlangan o\'tishlar', () => {
  const allowedKeys = new Set(ALLOWED.map(([f, t]) => `${f}>${t}`));
  const forbidden: [OrderStatus, OrderStatus][] = [];
  for (const from of ALL_ORDER_STATUSES) {
    for (const to of ALL_ORDER_STATUSES) {
      if (from !== to && !allowedKeys.has(`${from}>${to}`)) {
        forbidden.push([from, to]);
      }
    }
  }

  it('taqiqlangan holatlar ro\'yxati bo\'sh emas', () => {
    expect(forbidden.length).toBeGreaterThan(0);
  });

  it.each(forbidden)('%s → %s taqiqlangan (422 INVALID_STATUS_TRANSITION)', (from, to) => {
    expect(canTransitionOrder(from, to)).toBe(false);
    try {
      assertOrderTransition(from, to);
      expect.unreachable('xato tashlanishi kerak edi');
    } catch (error) {
      expect(error).toBeInstanceOf(AppException);
      expect((error as AppException).code).toBe('INVALID_STATUS_TRANSITION');
      expect((error as AppException).getStatus()).toBe(422);
    }
  });

  it('yakuniy holatlardan (COMPLETED, CANCELLED) hech qayerga o\'tib bo\'lmaydi', () => {
    expect(ORDER_TRANSITIONS.COMPLETED).toEqual([]);
    expect(ORDER_TRANSITIONS.CANCELLED).toEqual([]);
  });
});

describe('Qoldiq ta\'siri (band qilish / bo\'shatish)', () => {
  it('CONFIRMED ga o\'tganda band qilinadi', () => {
    expect(stockEffectOf('NEW', 'CONFIRMED')).toBe('reserve');
  });

  it('CONFIRMED yoki READY dan bekor qilinsa bo\'shatiladi', () => {
    expect(stockEffectOf('CONFIRMED', 'CANCELLED')).toBe('release');
    expect(stockEffectOf('READY', 'CANCELLED')).toBe('release');
  });

  it('NEW dan bekor qilinsa yoki READY ga o\'tsa — qoldiqqa ta\'sir yo\'q', () => {
    expect(stockEffectOf('NEW', 'CANCELLED')).toBe('none');
    expect(stockEffectOf('CONFIRMED', 'READY')).toBe('none');
  });
});

describe('Sabab (reason)', () => {
  it('bo\'sh joylar olib tashlanadi', () => {
    expect(normalizeCancelReason('  xaridor voz kechdi  ')).toBe('xaridor voz kechdi');
  });

  it('bo\'sh, juda qisqa (2 belgi) yoki juda uzun (201 belgi) — 400 VALIDATION_ERROR', () => {
    for (const bad of ['', '   ', 'ab', 'a'.repeat(201)]) {
      try {
        normalizeCancelReason(bad);
        expect.unreachable('xato tashlanishi kerak edi');
      } catch (error) {
        expect((error as AppException).code).toBe('VALIDATION_ERROR');
        expect((error as AppException).getStatus()).toBe(400);
      }
    }
  });
});

describe('planStatusChange — panel holat o\'zgarishi', () => {
  it('CONFIRMED: band qilish, sabab yo\'q, confirmedAt yoziladi', () => {
    expect(planStatusChange('NEW', 'CONFIRMED')).toEqual({
      effect: 'reserve',
      reason: null,
      timeField: 'confirmedAt',
    });
  });

  it('READY: qoldiqqa ta\'sir yo\'q, readyAt yoziladi', () => {
    expect(planStatusChange('CONFIRMED', 'READY')).toEqual({
      effect: 'none',
      reason: null,
      timeField: 'readyAt',
    });
  });

  it('CANCELLED: sabab tozalanadi, cancelledAt yoziladi', () => {
    expect(planStatusChange('READY', 'CANCELLED', '  tovar tugadi ')).toEqual({
      effect: 'release',
      reason: 'tovar tugadi',
      timeField: 'cancelledAt',
    });
  });

  it('CANCELLED sababsiz → 400 VALIDATION_ERROR', () => {
    expect(() => planStatusChange('NEW', 'CANCELLED')).toThrow(AppException);
  });

  it('COMPLETED ga /status orqali o\'tib bo\'lmaydi — faqat complete orqali', () => {
    try {
      planStatusChange('CONFIRMED', 'COMPLETED');
      expect.unreachable('xato tashlanishi kerak edi');
    } catch (error) {
      expect((error as AppException).code).toBe('INVALID_STATUS_TRANSITION');
      expect((error as AppException).getStatus()).toBe(422);
    }
  });

  it('COMPLETED dan CANCELLED — 422 INVALID_STATUS_TRANSITION', () => {
    try {
      planStatusChange('COMPLETED', 'CANCELLED', 'kechikdi');
      expect.unreachable('xato tashlanishi kerak edi');
    } catch (error) {
      expect((error as AppException).code).toBe('INVALID_STATUS_TRANSITION');
    }
  });

  it('NEW ga qaytish mumkin emas', () => {
    expect(() => planStatusChange('CONFIRMED', OrderStatus.NEW)).toThrow(AppException);
  });
});
