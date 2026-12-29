import { HttpStatus } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from '../common/errors.js';
import {
  assertStoreVisible,
  isPublicProduct,
  matchesStorefrontFilter,
  publicCategoryIds,
  storeAcceptsOrders,
  toPublicProduct,
  type StorefrontProductRow,
  type StorefrontStore,
} from './public-store-rules.js';
import { StorefrontService } from './storefront.service.js';

const store = (patch: Partial<StorefrontStore> = {}): StorefrontStore => ({
  id: 1,
  name: 'Baraka Market',
  slug: 'baraka',
  status: 'ACTIVE',
  phone: '+998901234567',
  address: 'Chilonzor, 12-uy',
  onlineOrdersEnabled: true,
  onlineBranchId: 1,
  deliveryEnabled: true,
  deliveryFee: 15000,
  minOrderAmount: 50000,
  ...patch,
});

const product = (patch: Partial<StorefrontProductRow> = {}): StorefrontProductRow => ({
  id: 41,
  name: 'Coca-Cola 1,5 l',
  unit: 'PIECE',
  salePrice: 12000,
  costPrice: 9000,
  description: null,
  imageKey: null,
  categoryId: 1,
  isActive: true,
  showOnline: true,
  quantity: 10,
  reserved: 0,
  ...patch,
});

const expectAppError = (fn: () => void, code: string, status: number) => {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(AppException);
    expect((error as AppException).code).toBe(code);
    expect((error as AppException).getStatus()).toBe(status);
    return;
  }
  throw new Error('Xato chiqishi kutilgan edi');
};

describe('assertStoreVisible', () => {
  it("do'kon bo'lmasa 404", () => {
    expectAppError(() => assertStoreVisible(null), ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND);
  });

  it('bloklangan do\'kon 404', () => {
    expectAppError(
      () => assertStoreVisible(store({ status: 'BLOCKED' })),
      ErrorCode.NOT_FOUND,
      HttpStatus.NOT_FOUND,
    );
  });

  it("faol do'konda xato bermaydi", () => {
    expect(assertStoreVisible(store()).slug).toBe('baraka');
  });
});

describe('storeAcceptsOrders', () => {
  it('uchala shart bajarilsa true', () => {
    expect(storeAcceptsOrders(store(), true)).toBe(true);
  });

  it('sozlama o\'chiq bo\'lsa false', () => {
    expect(storeAcceptsOrders(store({ onlineOrdersEnabled: false }), true)).toBe(false);
  });

  it('tarif ruxsat bermasa false', () => {
    expect(storeAcceptsOrders(store(), false)).toBe(false);
  });

  it("onlayn filial yo'q bo'lsa false", () => {
    expect(storeAcceptsOrders(store({ onlineBranchId: null }), true)).toBe(false);
  });
});

describe('isPublicProduct', () => {
  it('faol va showOnline — true', () => {
    expect(isPublicProduct(product())).toBe(true);
  });

  it('showOnline false — false', () => {
    expect(isPublicProduct(product({ showOnline: false }))).toBe(false);
  });

  it('nofaol — false', () => {
    expect(isPublicProduct(product({ isActive: false }))).toBe(false);
  });
});

describe('toPublicProduct', () => {
  it('tannarx chiqmaydi, bo\'sh qoldiq bor → inStock true', () => {
    const dto = toPublicProduct(product());
    expect(dto).toEqual({
      id: 41,
      name: 'Coca-Cola 1,5 l',
      unit: 'PIECE',
      price: 12000,
      description: null,
      imageUrl: null,
      categoryId: 1,
      inStock: true,
    });
    expect('costPrice' in dto).toBe(false);
    expect('quantity' in dto).toBe(false);
  });

  it('qoldiq band bo\'lsa (reserved = quantity) → inStock false', () => {
    expect(toPublicProduct(product({ quantity: 3, reserved: 3 })).inStock).toBe(false);
  });

  it('rasm kaliti bo\'lsa imageUrl ochiq manzilga aylanadi', () => {
    expect(toPublicProduct(product({ imageKey: 'abc.png' })).imageUrl).toBe(
      '/api/public/images/abc.png',
    );
  });
});

describe('matchesStorefrontFilter', () => {
  it('toifa bo\'yicha', () => {
    expect(matchesStorefrontFilter(product(), { categoryId: 1 })).toBe(true);
    expect(matchesStorefrontFilter(product(), { categoryId: 2 })).toBe(false);
  });

  it('nom bo\'yicha, katta-kichik harf farqi yo\'q', () => {
    expect(matchesStorefrontFilter(product(), { search: 'COLA' })).toBe(true);
    expect(matchesStorefrontFilter(product(), { search: 'fanta' })).toBe(false);
  });
});

describe('publicCategoryIds', () => {
  it('takrorlanmas, vitrinaga chiqmagan tovar hisobga olinmaydi', () => {
    const rows = [
      product({ id: 1, categoryId: 1 }),
      product({ id: 2, categoryId: 1 }),
      product({ id: 3, categoryId: 3, showOnline: false }),
      product({ id: 4, categoryId: 2 }),
      product({ id: 5, categoryId: null }),
    ];
    expect(publicCategoryIds(rows).sort((a, b) => a - b)).toEqual([1, 2]);
  });
});

describe('StorefrontService', () => {
  const service = new StorefrontService();

  it('bloklangan slug → 404', () => {
    expect(() => service.getStore('bloklangan')).toThrow(AppException);
  });

  it('mahsulotlar ichida showOnline=false tovar yo\'q', async () => {
    const page = await service.listProducts('baraka', { page: 1, pageSize: 20, skip: 0, take: 20 });
    expect(page.items.map((p) => p.id)).toEqual([41, 42, 43]);
    expect(page.items.find((p) => p.id === 42)?.inStock).toBe(false);
  });
});
