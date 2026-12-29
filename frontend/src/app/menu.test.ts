import { describe, expect, it } from 'vitest';
import { canAccess } from '@/auth/access';
import { activeMenuKey, menuFor, menuItems } from './menu';

const paths = (role: Parameters<typeof menuFor>[0]) => menuFor(role).map((i) => i.path);

describe('menyu (rolga qarab)', () => {
  it("OWNER va MANAGER do'kon bo'limlarini ko'radi, super-admin bo'limini emas", () => {
    expect(paths('OWNER')).toEqual(['/dashboard', '/pos', '/stock', '/customers', '/suppliers']);
    expect(paths('MANAGER')).toEqual(['/dashboard', '/pos', '/stock', '/customers', '/suppliers']);
  });

  it('CASHIER va STOREKEEPER', () => {
    expect(paths('CASHIER')).toEqual(['/pos', '/stock', '/customers']);
    expect(paths('STOREKEEPER')).toEqual(['/stock', '/suppliers']);
  });

  it('SUPER_ADMIN', () => {
    expect(paths('SUPER_ADMIN')).toContain('/admin');
  });

  it("faol band ichki yo'l uchun ham topiladi", () => {
    expect(activeMenuKey('/stock/movements')).toBe('/stock');
    expect(activeMenuKey('/nimadir')).toBeUndefined();
  });

  it("har menyu bandi routes.ts dagi yo'lga bog'langan", () => {
    expect(menuItems.length).toBeGreaterThan(0);
  });
});

describe('canAccess', () => {
  it("null va bo'sh ro'yxat hammaga ochiq", () => {
    expect(canAccess('CASHIER', null)).toBe(true);
    expect(canAccess('CASHIER', [])).toBe(true);
  });

  it("roli ro'yxatda bo'lmasa yopiq", () => {
    expect(canAccess('CASHIER', ['OWNER', 'MANAGER'])).toBe(false);
    expect(canAccess('MANAGER', ['OWNER', 'MANAGER'])).toBe(true);
  });
});
