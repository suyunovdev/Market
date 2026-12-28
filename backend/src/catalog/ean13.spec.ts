import { describe, expect, it } from 'vitest';
import { ean13CheckDigit, internalEan13, isValidEan13 } from './ean13.js';

describe('EAN-13', () => {
  it('tayyor kodning nazorat raqamini to\'g\'ri topadi (4006381333931)', () => {
    expect(ean13CheckDigit('400638133393')).toBe(1);
    expect(isValidEan13('4006381333931')).toBe(true);
  });

  it('noto\'g\'ri nazorat raqamini rad etadi', () => {
    expect(isValidEan13('4006381333932')).toBe(false);
  });

  it('tovar id uchun 13 xonali ichki kod yasaydi', () => {
    const code = internalEan13(41);
    expect(code).toBe('2000000000411');
    expect(code).toHaveLength(13);
    expect(isValidEan13(code)).toBe(true);
  });

  it('turli id lar uchun har xil va to\'g\'ri kod beradi', () => {
    for (const id of [1, 7, 41, 12345, 999_999_999]) {
      const code = internalEan13(id);
      expect(code.startsWith('200')).toBe(true);
      expect(isValidEan13(code)).toBe(true);
    }
  });

  it('noto\'g\'ri id da xato beradi', () => {
    expect(() => internalEan13(0)).toThrow();
    expect(() => internalEan13(1.5)).toThrow();
    expect(() => internalEan13(1_000_000_000)).toThrow();
  });
});
