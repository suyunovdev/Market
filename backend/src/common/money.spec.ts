import { describe, expect, it } from 'vitest';
import { Prisma } from '../generated/prisma/client.js';
import { lineAmount, percentOf, sum } from './money.js';

describe('money.ts', () => {
  describe('lineAmount', () => {
    it.each([
      [12990, 1.255, 16302],
      [3333, 0.5, 1667],
      [1000, 3, 3000],
      [0, 5, 0],
      [15000, 0, 0],
      [1000, 0.14, 140],
      [1999, 0.5, 1000],
    ])('%d × %d = %d', (price, qty, expected) => {
      expect(lineAmount(price, qty)).toBe(expected);
    });

    it('Prisma.Decimal miqdor bilan aniq hisoblaydi', () => {
      expect(lineAmount(12990, new Prisma.Decimal('1.255'))).toBe(16302);
      expect(lineAmount(3333, new Prisma.Decimal('0.5'))).toBe(1667);
    });
  });

  describe('percentOf', () => {
    it.each([
      [99999, 5, 4999],
      [100000, 5, 5000],
      [1000, 0, 0],
      [0, 15, 0],
      [10000, 100, 10000],
      [101, 5, 5],
    ])('%d ning %d%% i = %d (pastga yaxlitlanadi)', (amount, percent, expected) => {
      expect(percentOf(amount, percent)).toBe(expected);
    });
  });

  describe('sum', () => {
    it("sonlar yig'indisini qaytaradi", () => {
      expect(sum([])).toBe(0);
      expect(sum([1000, 2500, 500])).toBe(4000);
      expect(sum([1000, -300])).toBe(700);
    });
  });
});
