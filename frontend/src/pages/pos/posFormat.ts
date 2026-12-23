import type { Unit } from './cart';

/** Birlikning qisqa nomi (ekranda ko'rsatish uchun). */
export const UNIT_SHORT: Record<Unit, string> = {
  PIECE: 'dona',
  KG: 'kg',
  LITER: 'l',
  METER: 'm',
};

/**
 * Miqdorni kassaga odatdagi ko'rinishda chiqaradi:
 * PIECE -> "3", KG -> "1,250" (vergul — o'nlik ajratgich, kassir shunga o'rgangan).
 */
export function formatQty(qty: number, unit: Unit): string {
  if (unit === 'PIECE') return String(Math.round(qty));
  // Ortiqcha nollarni olib tashlaymiz: 1,250 -> 1,25 ; 2,000 -> 2
  const text = qty.toFixed(3).replace(/0+$/, '').replace(/\.$/, '');
  return text.replace('.', ',') || '0';
}

export function formatQtyWithUnit(qty: number, unit: Unit): string {
  return `${formatQty(qty, unit)} ${UNIT_SHORT[unit]}`;
}

/** + / − tugmasi qadami: dona tovar 1 ga, vaznli tovar 0.5 ga o'zgaradi. */
export function qtyStep(unit: Unit): number {
  return unit === 'PIECE' ? 1 : 0.5;
}

/** "1,25" yoki "1.25" matnini songa aylantiradi; noto'g'ri bo'lsa 0. */
export function parseQtyInput(text: string): number {
  const clean = text.replace(',', '.').replace(/[^\d.]/g, '');
  const num = Number.parseFloat(clean);
  if (!Number.isFinite(num) || num < 0) return 0;
  return Math.round(num * 1000) / 1000;
}
