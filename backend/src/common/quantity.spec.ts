import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from './errors.js';
import { assertQuantity, toDecimal, toNumber } from './quantity.js';

describe('quantity.ts', () => {
  describe('assertQuantity', () => {
    it("to'g'ri miqdorlarni qabul qiladi", () => {
      expect(() => assertQuantity('PIECE', 1)).not.toThrow();
      expect(() => assertQuantity('PIECE', 99999)).not.toThrow();
      expect(() => assertQuantity('KG', 1.255)).not.toThrow();
      expect(() => assertQuantity('KG', toDecimal(1.25))).not.toThrow();
      expect(() => assertQuantity('LITER', 0.5)).not.toThrow();
      expect(() => assertQuantity('METER', 0.001)).not.toThrow();
    });

    it.each([
      ['PIECE', 1.5],
      ['KG', 0.0005],
      ['LITER', 0.1234],
      ['METER', 1.9999],
      ['PIECE', 0],
      ['KG', -1],
      ['KG', 99999.001],
      ['PIECE', 100000],
      ['KG', Number.NaN],
      ['KG', Number.POSITIVE_INFINITY],
    ] as const)('%s birligi uchun %s miqdorini 422 bilan rad etadi', (unit, qty) => {
      try {
        assertQuantity(unit, qty);
        expect.unreachable('assertQuantity xato tashlashi kerak edi');
      } catch (error) {
        expect(error).toBeInstanceOf(AppException);
        const appError = error as AppException;
        expect(appError.getStatus()).toBe(422);
        expect(appError.code).toBe(ErrorCode.INVALID_QUANTITY);
      }
    });
  });

  describe('toDecimal va toNumber', () => {
    it("Prisma.Decimal va number o'rtasida qiymatni yo'qotmasdan o'giradi", () => {
      const decimal = toDecimal(1.255);
      expect(toNumber(decimal)).toBe(1.255);
      expect(toNumber(toDecimal(0))).toBe(0);
    });
  });
});
