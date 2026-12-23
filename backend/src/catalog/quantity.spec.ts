import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from '../common/errors.js';
import { Unit } from './dto/index.js';
import { assertQuantityValid, isQuantityValid } from './quantity.js';

describe('Miqdor birlikka mosligi', () => {
  it('PIECE uchun butun sonni qabul qiladi', () => {
    expect(isQuantityValid(Unit.PIECE, 0)).toBe(true);
    expect(isQuantityValid(Unit.PIECE, 5)).toBe(true);
  });

  it('PIECE uchun kasr sonni rad etadi (minStock: 1.5 → 422)', () => {
    expect(isQuantityValid(Unit.PIECE, 1.5)).toBe(false);
    try {
      assertQuantityValid(Unit.PIECE, 1.5, 'minStock');
      expect.unreachable('xato chiqishi kerak edi');
    } catch (error) {
      expect(error).toBeInstanceOf(AppException);
      expect((error as AppException).getStatus()).toBe(422);
      expect((error as AppException).code).toBe(ErrorCode.INVALID_QUANTITY);
    }
  });

  it('KG uchun 3 xonagacha kasrni qabul qiladi', () => {
    expect(isQuantityValid(Unit.KG, 1.255)).toBe(true);
    expect(isQuantityValid(Unit.LITER, 0.5)).toBe(true);
    expect(isQuantityValid(Unit.METER, 12)).toBe(true);
  });

  it('KG uchun eng kichik miqdor 0.001 qabul qilinadi', () => {
    expect(isQuantityValid(Unit.KG, 0.001)).toBe(true);
    expect(isQuantityValid(Unit.KG, 0.0005)).toBe(false);
  });

  it('KG uchun 3 xonadan ko\'p kasrni rad etadi', () => {
    expect(isQuantityValid(Unit.KG, 1.2555)).toBe(false);
  });

  it('manfiy son hamma birlikda rad etiladi', () => {
    expect(isQuantityValid(Unit.PIECE, -1)).toBe(false);
    expect(isQuantityValid(Unit.KG, -0.5)).toBe(false);
  });
});
