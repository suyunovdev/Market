import { Injectable } from '@nestjs/common';
import { paginate, type Paginated } from '../common/dto/pagination.dto.js';
import { Unit } from '../catalog/dto/index.js';
import type { PublicProductQueryDto } from './public.dto.js';
import {
  assertStoreVisible,
  collectPublicCategories,
  filterPublicProducts,
  toPublicProduct,
  toPublicStore,
  type PublicProduct,
  type PublicProductSource,
  type PublicStore,
  type PublicStoreSource,
} from './public-rules.js';

/**
 * T-58: vitrina ochiq API servisi.
 * Hozircha ma'lumot xotiradagi namuna (fixture) dan olinadi — T-05 (Prisma: Store,
 * Product, StoreSettings) tugagach, shu metodlar ichi Prisma so'roviga almashtiriladi.
 * Qoidalar (kim ko'rinadi, nima chiqadi) `public-rules.ts` da — ular o'zgarmaydi.
 */
const STORES: PublicStoreSource[] = [
  {
    id: 1,
    name: 'Baraka Market',
    slug: 'baraka',
    status: 'ACTIVE',
    phone: '+998901234567',
    address: "Toshkent, Chilonzor 5",
    onlineOrdersEnabled: true,
    planAllowsOnlineOrders: true,
    onlineBranchId: 3,
    deliveryEnabled: true,
    deliveryFee: 5000,
    minOrderAmount: 20000,
  },
  {
    id: 2,
    name: "To'xtatilgan do'kon",
    slug: 'yopiq',
    status: 'BLOCKED',
    phone: null,
    address: null,
    onlineOrdersEnabled: true,
    planAllowsOnlineOrders: true,
    onlineBranchId: 4,
    deliveryEnabled: false,
    deliveryFee: 0,
    minOrderAmount: 0,
  },
];

const PRODUCTS: PublicProductSource[] = [
  {
    id: 41,
    storeId: 1,
    name: 'Coca-Cola 1,5 l',
    unit: Unit.PIECE,
    price: 12000,
    description: 'Gazli ichimlik',
    imageUrl: 'https://cdn.example.com/cola.jpg',
    category: { id: 2, name: 'Ichimliklar' },
    isActive: true,
    showOnline: true,
    availableInOnlineBranch: 7,
  },
  {
    id: 42,
    storeId: 1,
    name: 'Non',
    unit: Unit.PIECE,
    price: 4000,
    description: null,
    imageUrl: null,
    category: { id: 1, name: 'Non mahsulotlari' },
    isActive: true,
    showOnline: true,
    availableInOnlineBranch: 0,
  },
  {
    id: 43,
    storeId: 1,
    name: 'Yopiq tovar',
    unit: Unit.KG,
    price: 9000,
    description: null,
    imageUrl: null,
    category: { id: 3, name: 'Boshqa' },
    isActive: true,
    showOnline: false,
    availableInOnlineBranch: 5,
  },
  {
    id: 44,
    storeId: 2,
    name: "Boshqa do'kon tovari",
    unit: Unit.PIECE,
    price: 1000,
    description: null,
    imageUrl: null,
    category: { id: 1, name: 'Non mahsulotlari' },
    isActive: true,
    showOnline: true,
    availableInOnlineBranch: 3,
  },
];

@Injectable()
export class PublicService {
  getStore(slug: string): PublicStore {
    return toPublicStore(this.findVisibleStore(slug));
  }

  listCategories(slug: string): { id: number; name: string }[] {
    const store = this.findVisibleStore(slug);
    return collectPublicCategories(store.id, PRODUCTS);
  }

  listProducts(slug: string, query: PublicProductQueryDto): Paginated<PublicProduct> {
    const store = this.findVisibleStore(slug);
    const visible = filterPublicProducts(store.id, PRODUCTS, {
      categoryId: query.categoryId,
      search: query.search,
    });
    const pageItems = visible.slice(query.skip, query.skip + query.take).map(toPublicProduct);
    return paginate(pageItems, visible.length, query);
  }

  /** Slug bo'yicha do'konni topadi; yo'q yoki bloklangan bo'lsa 404. */
  private findVisibleStore(slug: string): PublicStoreSource {
    return assertStoreVisible(STORES.find((store) => store.slug === slug) ?? null);
  }
}
