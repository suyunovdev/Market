import { describe, expect, it } from 'vitest';
import { TenantContextService } from './tenant-context.service.js';
import { TENANT_MODELS, applyTenantScope } from './tenant-extension.js';

describe('tenant-extension.ts', () => {
  it('findMany ga storeId filtrini avtomatik qoshadi', () => {
    const result = applyTenantScope('Category', 'findMany', { where: { isActive: true } }, 7);
    expect(result).toEqual({ where: { isActive: true, storeId: 7 } });
  });

  it("create da storeId ni kontekstdan yozadi", () => {
    const result = applyTenantScope('Product', 'create', { data: { name: 'Olma' } }, 5);
    expect(result).toEqual({ data: { name: 'Olma', storeId: 5 } });
  });

  it("createMany da har bir qatorga storeId yozadi", () => {
    const result = applyTenantScope(
      'SaleItem',
      'createMany',
      { data: [{ productId: 1 }, { productId: 2 }] },
      9,
    );
    expect(result).toEqual({
      data: [
        { productId: 1, storeId: 9 },
        { productId: 2, storeId: 9 },
      ],
    });
  });

  it("upsert da where va create ga storeId qoshadi", () => {
    const result = applyTenantScope(
      'Stock',
      'upsert',
      {
        where: { branchId_productId: { branchId: 1, productId: 4 } },
        create: { branchId: 1, productId: 4 },
        update: { quantity: 10 },
      },
      3,
    );
    expect(result).toEqual({
      where: { branchId_productId: { branchId: 1, productId: 4 }, storeId: 3 },
      create: { branchId: 1, productId: 4, storeId: 3 },
      update: { quantity: 10 },
    });
  });

  it("kontekstda storeId yo'q bo'lsa xato tashlaydi", () => {
    expect(() => applyTenantScope('Category', 'findMany', {}, null)).toThrow(
      "Tenant konteksti yo'q",
    );
    expect(() => applyTenantScope('Category', 'create', { data: { name: 'X' } }, undefined)).toThrow(
      "Tenant konteksti yo'q",
    );
  });

  it("boshqa do'kon storeId si bilan create va where xato tashlaydi", () => {
    expect(() =>
      applyTenantScope('Category', 'create', { data: { name: 'X', storeId: 2 } }, 1),
    ).toThrow(/taqiqlangan/);

    expect(() =>
      applyTenantScope('Category', 'findFirst', { where: { id: 10, storeId: 2 } }, 1),
    ).toThrow(/taqiqlangan/);

    expect(() =>
      applyTenantScope('Category', 'update', { where: { id: 10 }, data: { storeId: 2 } }, 1),
    ).toThrow(/taqiqlangan/);
  });

  it('tenant bolmagan modellarga tegmaydi', () => {
    const args = { where: { tokenHash: 'abc' } };
    expect(TENANT_MODELS.has('RefreshToken')).toBe(false);
    expect(applyTenantScope('RefreshToken', 'findUnique', args, null)).toBe(args);
  });

  it('TenantContextService.runAs parallel chaqiruvlarni ajratib turadi', async () => {
    const ctx = new TenantContextService();
    const [a, b] = await Promise.all([
      ctx.runAs(1, async () => {
        await Promise.resolve();
        return ctx.requireStoreId();
      }),
      ctx.runAs(2, async () => {
        await Promise.resolve();
        return ctx.requireStoreId();
      }),
    ]);

    expect(a).toBe(1);
    expect(b).toBe(2);
    expect(() => ctx.requireStoreId()).toThrow("Tenant konteksti yo'q");
  });
});
