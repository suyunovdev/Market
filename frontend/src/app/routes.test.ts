import { describe, expect, it } from 'vitest';
import { pageRoutes } from './routes';

describe('pageRoutes (arxitektura.md 5.1)', () => {
  it("kirish va har rolning bosh sahifasi bor", () => {
    const paths = pageRoutes.map((r) => r.path);
    for (const p of ['/login', '/change-password', '/dashboard', '/pos', '/stock', '/admin']) {
      expect(paths).toContain(p);
    }
  });

  it("yo'llar takrorlanmaydi, sarlavha va task raqami bor", () => {
    expect(new Set(pageRoutes.map((r) => r.path)).size).toBe(pageRoutes.length);
    for (const r of pageRoutes) {
      expect(r.title.trim()).not.toBe('');
      expect(r.task).toMatch(/^T-\d+$/);
    }
  });
});
