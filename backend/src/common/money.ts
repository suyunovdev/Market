import { Prisma } from '../generated/prisma/client.js';

/**
 * Qator summasi: unitPrice × quantity (butun so'm, yarim — yuqoriga yaxlitlanadi).
 * Float xatolaridan qochish uchun Prisma.Decimal bilan hisoblanadi.
 */
export function lineAmount(unitPrice: number, quantity: Prisma.Decimal | number): number {
  return new Prisma.Decimal(unitPrice)
    .mul(quantity)
    .toDecimalPlaces(0, Prisma.Decimal.ROUND_HALF_UP)
    .toNumber();
}

/**
 * Foiz miqdori: amount ning percent% qismi (pastga yaxlitlanadi).
 * Masalan, kassir chegirma chegarasini hisoblash uchun.
 */
export function percentOf(amount: number, percent: number): number {
  return new Prisma.Decimal(amount)
    .mul(percent)
    .div(100)
    .toDecimalPlaces(0, Prisma.Decimal.ROUND_FLOOR)
    .toNumber();
}

/** Sonlar yig'indisi (Prisma.Decimal orqali aniq hisoblanadi). */
export function sum(numbers: readonly number[]): number {
  return numbers
    .reduce((acc, value) => acc.plus(value), new Prisma.Decimal(0))
    .toNumber();
}
