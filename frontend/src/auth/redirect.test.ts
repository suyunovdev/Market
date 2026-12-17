import { describe, expect, it } from 'vitest';
import { homePathFor, safeNext } from './redirect';

describe('homePathFor', () => {
  it("rolga qarab bosh sahifa (arxitektura.md 5.1)", () => {
    expect(homePathFor('OWNER')).toBe('/dashboard');
    expect(homePathFor('MANAGER')).toBe('/dashboard');
    expect(homePathFor('CASHIER')).toBe('/pos');
    expect(homePathFor('STOREKEEPER')).toBe('/stock');
    expect(homePathFor('SUPER_ADMIN')).toBe('/admin');
  });
});

describe('safeNext', () => {
  it("ichki yo'lni qaytaradi", () => {
    expect(safeNext('/products?page=2')).toBe('/products?page=2');
  });

  it("tashqi va noto'g'ri yo'llarni rad etadi", () => {
    for (const bad of [
      null,
      undefined,
      '',
      'products',
      '//evil.uz',
      '/\\evil.uz',
      'https://evil.uz',
    ]) {
      expect(safeNext(bad)).toBeNull();
    }
  });
});
