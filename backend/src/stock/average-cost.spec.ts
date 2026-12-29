import { describe, expect, it } from 'vitest';
import { newAverageCost } from './average-cost.js';

describe("O'rtacha tannarx (arxitektura.md 7.4, T-27)", () => {
  it('10 dona × 1 000 bor, kirim 10 × 2 000 → 1 500', () => {
    expect(newAverageCost(10, 1000, 10, 2000)).toBe(1500);
  });

  it("qoldiq ≤ 0 bo'lsa — tannarx = kirim narxi", () => {
    expect(newAverageCost(-2, 1000, 5, 3000)).toBe(3000);
    expect(newAverageCost(0, 1000, 5, 3000)).toBe(3000);
  });

  it("qoldiq 0, tannarx 0 bo'lsa — kirim narxi olinadi", () => {
    expect(newAverageCost(0, 0, 7, 2500)).toBe(2500);
  });

  it('yig\'indi yarim bo\'lsa — yuqoriga yaxlitlanadi', () => {
    // (1 × 100 + 1 × 101) / 2 = 100.5 → 101
    expect(newAverageCost(1, 100, 1, 101)).toBe(101);
    // (3 × 1000 + 1 × 2001) / 4 = 1250.25 → 1250
    expect(newAverageCost(3, 1000, 1, 2001)).toBe(1250);
  });

  it('eski qoldiq manfiy bo\'lsa ham nolga tenglashtirilmaydi — kirim narxi', () => {
    expect(newAverageCost(-10, 1500, 3, 3000)).toBe(3000);
  });
});
