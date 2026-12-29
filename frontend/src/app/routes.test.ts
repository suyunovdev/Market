import { describe, expect, it } from 'vitest';
import { canAccess } from '@/auth/access';
import { pageRoutes } from './routes';

describe('pageRoutes (arxitektura.md 5.1)', () => {
  it("5.1 jadvalidagi hamma yo'l bor", () => {
    const paths = pageRoutes.map((r) => r.path);
    for (const p of [
      '/login',
      '/register',
      '/change-password',
      '/dashboard',
      '/pos',
      '/pos/shift',
      '/sales',
      '/sales/:id',
      '/products',
      '/products/import',
      '/categories',
      '/stock',
      '/stock/movements',
      '/receipts',
      '/receipts/:id',
      '/write-offs',
      '/inventories',
      '/inventories/:id',
      '/transfers',
      '/customers',
      '/customers/:id',
      '/suppliers',
      '/suppliers/:id',
      '/expenses',
      '/reports',
      '/orders',
      '/staff',
      '/settings',
      '/profile',
      '/admin',
      '/admin/stores/:id',
      '/s/:slug',
      '/s/:slug/orders/:token',
    ]) {
      expect(paths, p).toContain(p);
    }
  });

  it('ruxsat: super-admin paneli faqat SUPER_ADMIN ga, hisobot faqat OWNER/MANAGER ga', () => {
    const byPath = (p: string) => pageRoutes.find((r) => r.path === p)?.roles;
    expect(byPath('/admin')).toEqual(['SUPER_ADMIN']);
    expect(byPath('/admin/stores/:id')).toEqual(['SUPER_ADMIN']);
    expect(byPath('/reports')).toEqual(['OWNER', 'MANAGER']);
    expect(canAccess('CASHIER', byPath('/reports') ?? null)).toBe(false);
    expect(canAccess('CASHIER', byPath('/dashboard') ?? null)).toBe(false);
    expect(canAccess('OWNER', byPath('/dashboard') ?? null)).toBe(true);
  });

  it("ichki sahifa ruxsati asosiy bo'lim bilan bir xil", () => {
    const byPath = (p: string) => pageRoutes.find((r) => r.path === p)?.roles;
    expect(byPath('/sales/:id')).toEqual(byPath('/sales'));
    expect(byPath('/receipts/:id')).toEqual(byPath('/receipts'));
    expect(byPath('/inventories/:id')).toEqual(byPath('/inventories'));
    expect(byPath('/stock/movements')).toEqual(byPath('/receipts'));
    // import faqat OWNER/MANAGER ga, tovarlar ro'yxati esa hammaga
    expect(byPath('/products/import')).toEqual(['OWNER', 'MANAGER']);
  });

  it("SUPER_ADMIN do'kon bo'limlarini ko'rmaydi, lekin o'z profilini ko'radi", () => {
    const byPath = (p: string) => pageRoutes.find((r) => r.path === p)?.roles;
    expect(canAccess('SUPER_ADMIN', byPath('/products') ?? null)).toBe(false);
    expect(canAccess('SUPER_ADMIN', byPath('/stock') ?? null)).toBe(false);
    expect(canAccess('SUPER_ADMIN', byPath('/profile') ?? null)).toBe(true);
    expect(canAccess('CASHIER', byPath('/products') ?? null)).toBe(true);
    expect(canAccess('CASHIER', byPath('/stock') ?? null)).toBe(true);
  });

  it('mijozlar va xarajatlar kassirga ham ochiq', () => {
    const byPath = (p: string) => pageRoutes.find((r) => r.path === p)?.roles;
    expect(canAccess('CASHIER', byPath('/customers') ?? null)).toBe(true);
    expect(canAccess('CASHIER', byPath('/expenses') ?? null)).toBe(true);
  });

  it("yo'llar takrorlanmaydi, sarlavha va task raqami bor", () => {
    expect(new Set(pageRoutes.map((r) => r.path)).size).toBe(pageRoutes.length);
    for (const r of pageRoutes) {
      expect(r.title.trim()).not.toBe('');
      expect(r.task).toMatch(/^T-\d+$/);
    }
  });
});
