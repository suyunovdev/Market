import dayjs, { APP_TZ } from '../lib/dayjs';
import type { Unit } from '../lib/format';

export type DateRangePreset = 'today' | 'yesterday' | 'last7' | 'thisMonth' | 'lastMonth' | 'custom';

export interface DateRangeValue {
  from: string; // YYYY-MM-DD (Toshkent kuni)
  to: string; // YYYY-MM-DD (Toshkent kuni)
}

/**
 * Miqdor matnini birlik bo'yicha songa aylantiradi (vergul ham, nuqta ham qabul qilinadi).
 * PIECE -> butun son; KG, LITER, METER -> 3 xonagacha kasr.
 */
export function parseQuantityInput(raw: string | undefined, unit: Unit = 'PIECE'): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/\s/g, '').replace(',', '.').replace(/[^\d.]/g, '');
  if (!cleaned) return 0;

  const firstDot = cleaned.indexOf('.');
  const normalized =
    firstDot === -1
      ? cleaned
      : `${cleaned.slice(0, firstDot + 1)}${cleaned.slice(firstDot + 1).replace(/\./g, '')}`;

  const parsed = Number.parseFloat(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return 0;
  if (unit === 'PIECE') return Math.floor(parsed);
  return Math.round(parsed * 1000) / 1000;
}

/** Berilgan preset uchun Toshkent sanasida `{ from, to }` oralig'ini qaytaradi. */
export function getDateRangePreset(
  preset: Exclude<DateRangePreset, 'custom'>,
  nowInput?: string | Date,
): DateRangeValue {
  const now = nowInput ? dayjs(nowInput).tz(APP_TZ) : dayjs().tz(APP_TZ);
  switch (preset) {
    case 'today': {
      const d = now.format('YYYY-MM-DD');
      return { from: d, to: d };
    }
    case 'yesterday': {
      const d = now.subtract(1, 'day').format('YYYY-MM-DD');
      return { from: d, to: d };
    }
    case 'last7':
      return {
        from: now.subtract(6, 'day').format('YYYY-MM-DD'),
        to: now.format('YYYY-MM-DD'),
      };
    case 'thisMonth':
      return {
        from: now.startOf('month').format('YYYY-MM-DD'),
        to: now.format('YYYY-MM-DD'),
      };
    case 'lastMonth': {
      const prev = now.subtract(1, 'month');
      return {
        from: prev.startOf('month').format('YYYY-MM-DD'),
        to: prev.endOf('month').format('YYYY-MM-DD'),
      };
    }
  }
}
