import { describe, it, expect } from 'vitest';
import { validateEnv } from './env.schema.js';

const SECRET = 'test-secret-at-least-32-characters-long';

describe('validateEnv', () => {
  it("kerakli o'zgaruvchilar bo'lsa, standart qiymatlar bilan parse qiladi", () => {
    const parsed = validateEnv({
      DATABASE_URL: 'postgresql://market:market@localhost:5432/market',
      JWT_ACCESS_SECRET: SECRET,
    });
    expect(parsed.PORT).toBe(3000);
    expect(parsed.APP_TIMEZONE).toBe('Asia/Tashkent');
    expect(parsed.TRIAL_DAYS).toBe(14);
    expect(parsed.COOKIE_SECURE).toBe(false);
  });

  it("majburiy o'zgaruvchi yo'q bo'lsa, xato berib to'xtaydi", () => {
    expect(() => validateEnv({ PORT: '3000' })).toThrowError(/JWT_ACCESS_SECRET berilmagan/);
  });

  it('qisqa JWT_ACCESS_SECRET ni qabul qilmaydi', () => {
    expect(() =>
      validateEnv({ DATABASE_URL: 'postgresql://x', JWT_ACCESS_SECRET: 'qisqa' }),
    ).toThrowError(/JWT_ACCESS_SECRET/);
  });
});
