import { describe, expect, it } from 'vitest';
import { FALLBACK_SLUG, isReservedSlug, slugCandidates, toSlug } from './slug.js';

describe('slug.ts', () => {
  describe('toSlug', () => {
    it("kichik harfga o'giradi va bo'sh joyni '-' qiladi", () => {
      expect(toSlug('Baraka Market')).toBe('baraka-market');
    });

    it("o' va g' harflarini lotinga o'giradi, sh ni saqlaydi", () => {
      expect(toSlug("Do'kon №1")).toBe('dokon-1');
      expect(toSlug("G'alla savdo")).toBe('galla-savdo');
      expect(toSlug("Sho'rva oshxona")).toBe('shorva-oshxona');
    });

    it("egri apostrofni ham to'g'ri tozalaydi", () => {
      expect(toSlug('G\u2018alla')).toBe('galla');
      expect(toSlug('Do\u02bbkon')).toBe('dokon');
    });

    it("bo'sh yoki 3 belgidan qisqa nom uchun 'dokon' qaytaradi", () => {
      expect(toSlug('')).toBe(FALLBACK_SLUG);
      expect(toSlug('Ab')).toBe(FALLBACK_SLUG);
      expect(toSlug('!!!')).toBe(FALLBACK_SLUG);
    });

    it("40 belgidan oshmaydi va oxirida '-' qoldirmaydi", () => {
      const slug = toSlug('a'.repeat(38) + ' baraka');
      expect(slug.length).toBeLessThanOrEqual(40);
      expect(slug.endsWith('-')).toBe(false);
    });
  });

  describe('slugCandidates', () => {
    it("oddiy nom uchun o'zidan, keyin '-2', '-3' dan davom etadi", () => {
      const gen = slugCandidates('Baraka Market');
      expect(gen.next().value).toBe('baraka-market');
      expect(gen.next().value).toBe('baraka-market-2');
      expect(gen.next().value).toBe('baraka-market-3');
    });

    it("band so'zlar ('admin', 'api', 's', 'app', 'login') uchun '-2' dan boshlaydi", () => {
      for (const word of ['admin', 'api', 'app', 'login']) {
        expect(isReservedSlug(word)).toBe(true);
        expect(slugCandidates(word).next().value).toBe(`${word}-2`);
      }
      expect(isReservedSlug('s')).toBe(true);
    });

    it("uzun nomga '-2' qo'shilganda 40 belgidan oshmaydi", () => {
      const longName = 'a'.repeat(40);
      const gen = slugCandidates(longName);
      gen.next();
      const second = gen.next().value ?? '';
      expect(second.length).toBeLessThanOrEqual(40);
      expect(second.endsWith('-2')).toBe(true);
    });
  });
});
