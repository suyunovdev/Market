import { describe, expect, it } from 'vitest';
import { isTashkentTimezone } from './timezone';

describe('isTashkentTimezone', () => {
  it('Toshkent (UTC+5) — ha', () => {
    expect(isTashkentTimezone('Asia/Tashkent')).toBe(true);
    expect(isTashkentTimezone('Asia/Samarkand')).toBe(true);
  });

  it("boshqa zona — yo'q", () => {
    expect(isTashkentTimezone('Europe/Moscow')).toBe(false);
    expect(isTashkentTimezone('UTC')).toBe(false);
  });
});
