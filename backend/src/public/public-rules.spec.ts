import { describe, expect, it } from 'vitest';
import { Unit } from '../catalog/dto/index.js';
import {
  assertStoreVisible,
  collectPublicCategories,
  computeAcceptsOrders,
  filterPublicProducts,
  isProductVisible,
  toPublicProduct,
  toPublicStore,
  type PublicProductSource,
  type PublicStoreSource,
} from './public-rules.js';

const store: PublicStoreSource = {
  id: 1,
  name: 'Baraka Market',
  slug: 'baraka',
  status: 'ACTIVE',
  phone: '+998901234567',
  address: 'Toshkent',
  onlineOrdersEnabled: true,
  planAllowsOnlineOrders: true,
  onlineBranchId: 3,
  deliveryEnabled: true,
  deliveryFee: 5000,
  minOrderAmount: 20000,
};

const product = (over: Partial<PublicProductSource> = {}): PublicProductSource => ({
  id: 41,
  storeId: 1,
  name: 'Coca-Cola 1,5 l',
  unit: Unit.PIECE,
  price: 12000,
  description: null,
  imageUrl: null,
  category: { id: 2, name: 'Ichimliklar' },
  isActive: true,
  showOnline: true,
  availableInOnlineBranch: 3,
  ...over,
});

describe('T-58 vitrina qoidalari', () => {
  it("yo'q do'kon 404 (NOT_FOUND) beradi", () => {
    expect(() => assertStoreVisible(null)).toThrowError(/topilmadi/);
  });

  it("bloklangan do'kon 404 beradi", () => {
    expect(() => assertStoreVisible({ ...store, status: 'BLOCKED' })).toThrow();
  });

  it("PublicStore ichida id, status, tarif yo'q", () => {
    const result = toPublicStore(store);
    expect(result).toEqual({
      name: 'Baraka Market',
      slug: 'baraka',
      phone: '+998901234567',
      address: 'Toshkent',
      acceptsOrders: true,
      deliveryEnabled: true,
      deliveryFee: 5000,
      minOrderAmount: 20000,
    });
    expect(Object.keys(result)).not.toContain('id');
    expect(Object.keys(result)).not.toContain('status');
  });

  it('acceptsOrders: buyurtma, tarif va onlayn filial — uchalasi shart', () => {
    expect(computeAcceptsOrders(store)).toBe(true);
    expect(computeAcceptsOrders({ ...store, onlineOrdersEnabled: false })).toBe(false);
    expect(computeAcceptsOrders({ ...store, planAllowsOnlineOrders: false })).toBe(false);
    expect(computeAcceptsOrders({ ...store, onlineBranchId: null })).toBe(false);
  });

  it('faqat faol va showOnline tovar ko\'rinadi', () => {
    expect(isProductVisible(product())).toBe(true);
    expect(isProductVisible(product({ showOnline: false }))).toBe(false);
    expect(isProductVisible(product({ isActive: false }))).toBe(false);
  });

  it("PublicProduct aniq qoldiq va tannarxni chiqarmaydi, inStock beradi", () => {
    const inStock = toPublicProduct(product({ availableInOnlineBranch: 7 }));
    expect(inStock.inStock).toBe(true);
    expect(Object.keys(inStock)).not.toContain('availableInOnlineBranch');
    expect(Object.keys(inStock)).not.toContain('cost');
    expect(toPublicProduct(product({ availableInOnlineBranch: 0 })).inStock).toBe(false);
    expect(toPublicProduct(product({ availableInOnlineBranch: -2 })).inStock).toBe(false);
  });

  it("boshqa do'kon tovari ro'yxatga tushmaydi", () => {
    const list = filterPublicProducts(1, [product(), product({ id: 99, storeId: 2 })], {});
    expect(list.map((p) => p.id)).toEqual([41]);
  });

  it('categoryId va search bo\'yicha filtrlaydi', () => {
    const items = [product(), product({ id: 42, name: 'Non', category: { id: 1, name: 'Non' } })];
    expect(filterPublicProducts(1, items, { categoryId: 1 }).map((p) => p.id)).toEqual([42]);
    expect(filterPublicProducts(1, items, { search: ' cola ' }).map((p) => p.id)).toEqual([41]);
    expect(filterPublicProducts(1, items, { search: 'yoq' })).toEqual([]);
  });

  it("toifalar takrorlanmaydi va ko'rinmaydigan tovardan olinmaydi", () => {
    const items = [
      product(),
      product({ id: 42, name: 'Fanta', category: { id: 2, name: 'Ichimliklar' } }),
      product({ id: 43, name: 'Yopiq', category: { id: 3, name: 'Yopiq' }, showOnline: false }),
    ];
    expect(collectPublicCategories(1, items)).toEqual([{ id: 2, name: 'Ichimliklar' }]);
  });
});
