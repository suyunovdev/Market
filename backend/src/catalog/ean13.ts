/**
 * Ichki EAN-13 shtrix-kod (arxitektura.md 7.3, TZ T-14).
 * Tuzilishi: "200" + tovar id (9 xona, chapdan 0 bilan to'ldiriladi) + nazorat raqami.
 * "200" — ichki (o'z) kodlar uchun ajratilgan prefiks.
 */

const INTERNAL_PREFIX = '200';
export const MAX_INTERNAL_ID = 999_999_999;

/** 12 xonali kod uchun EAN-13 nazorat raqamini hisoblaydi. */
export function ean13CheckDigit(first12: string): number {
  if (!/^\d{12}$/.test(first12)) {
    throw new Error('EAN-13 uchun 12 xona raqam kerak');
  }
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = Number(first12[i]);
    // 1-, 3-, 5-... xonalar (indeks 0, 2, 4...) 1 ga, qolganlari 3 ga ko'paytiriladi.
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  return (10 - (sum % 10)) % 10;
}

/** Tovar id dan 13 xonali ichki shtrix-kod yasaydi. */
export function internalEan13(id: number): string {
  if (!Number.isInteger(id) || id < 1 || id > MAX_INTERNAL_ID) {
    throw new Error(`Tovar id 1..${MAX_INTERNAL_ID} oralig'ida bo'lishi kerak`);
  }
  const first12 = INTERNAL_PREFIX + String(id).padStart(9, '0');
  return first12 + String(ean13CheckDigit(first12));
}

/** 13 xonali kodning nazorat raqami to'g'rimi. */
export function isValidEan13(code: string): boolean {
  if (!/^\d{13}$/.test(code)) return false;
  return Number(code[12]) === ean13CheckDigit(code.slice(0, 12));
}
