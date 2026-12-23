import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from '../errors.js';
import { extractIdempotencyKey } from './idempotency-key.decorator.js';

describe('extractIdempotencyKey', () => {
  it("to'g'ri UUID sarlavhasini qaytaradi", () => {
    const uuid = '550e8400-e29b-41d4-a716-446655440000';
    expect(extractIdempotencyKey({ headers: { 'idempotency-key': uuid } })).toBe(uuid);
    expect(extractIdempotencyKey({ headers: { 'idempotency-key': `  ${uuid}  ` } })).toBe(uuid);
  });

  it.each<[string, Record<string, string | string[] | undefined>]>([
    ['sarlavha yoq', {}],
    ["bo'sh matn", { 'idempotency-key': '' }],
    ['UUID emas', { 'idempotency-key': 'not-a-uuid' }],
    ['massiv', { 'idempotency-key': ['550e8400-e29b-41d4-a716-446655440000'] }],
  ])('%s holatda 400 VALIDATION_ERROR tashlaydi', (_label, headers) => {
    try {
      extractIdempotencyKey({ headers });
      expect.unreachable('extractIdempotencyKey xato tashlashi kerak edi');
    } catch (error) {
      expect(error).toBeInstanceOf(AppException);
      const appError = error as AppException;
      expect(appError.getStatus()).toBe(400);
      expect(appError.code).toBe(ErrorCode.VALIDATION_ERROR);
    }
  });
});
