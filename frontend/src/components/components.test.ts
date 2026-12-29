import { describe, expect, it } from 'vitest';
import { getDateRangePreset, parseQuantityInput } from './utils';

describe('parseQuantityInput (T-22)', () => {
  it('PIECE uchun faqat butun son qaytaradi', () => {
    expect(parseQuantityInput('3', 'PIECE')).toBe(3);
    expect(parseQuantityInput('3.9', 'PIECE')).toBe(3);
    expect(parseQuantityInput('3,7', 'PIECE')).toBe(3);
  });

  it('KG/LITER/METER uchun vergul va nuqtani qabul qiladi, 3 xonagacha yaxlitlaydi', () => {
    expect(parseQuantityInput('1,250', 'KG')).toBe(1.25);
    expect(parseQuantityInput('1.2346', 'KG')).toBe(1.235);
    expect(parseQuantityInput('0,5', 'LITER')).toBe(0.5);
    expect(parseQuantityInput('2,125', 'METER')).toBe(2.125);
    expect(parseQuantityInput('1.2.3', 'KG')).toBe(1.23);
  });

  it('bo\'sh yoki noto\'g\'ri matnda 0 qaytaradi', () => {
    expect(parseQuantityInput('', 'KG')).toBe(0);
    expect(parseQuantityInput('abc', 'PIECE')).toBe(0);
    expect(parseQuantityInput(undefined, 'KG')).toBe(0);
  });
});

describe('getDateRangePreset (T-22, Toshkent kuni)', () => {
  // 2026-12-28T20:00:00.000Z -> Toshkentda 2026-12-29 01:00
  const now = '2026-12-28T20:00:00.000Z';

  it('Bugun, Kecha va 7 kun oraliqlarini Toshkent bo\'yicha hisoblaydi', () => {
    expect(getDateRangePreset('today', now)).toEqual({ from: '2026-12-29', to: '2026-12-29' });
    expect(getDateRangePreset('yesterday', now)).toEqual({ from: '2026-12-28', to: '2026-12-28' });
    expect(getDateRangePreset('last7', now)).toEqual({ from: '2026-12-23', to: '2026-12-29' });
  });

  it('Shu oy va O\'tgan oy oraliqlarini to\'g\'ri qaytaradi', () => {
    expect(getDateRangePreset('thisMonth', now)).toEqual({ from: '2026-12-01', to: '2026-12-29' });
    expect(getDateRangePreset('lastMonth', now)).toEqual({ from: '2026-11-01', to: '2026-11-30' });
  });
});
