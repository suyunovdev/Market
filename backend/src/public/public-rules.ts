import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import type { Unit } from '../catalog/dto/index.js';

/**
 * T-58: vitrina (ochiq API) qoidalari. Sof funksiyalar — bazaga tegmaydi.
 * Maqsad: xaridor faqat ko'rsatiladigan narsani ko'rsin; tannarx, aniq qoldiq,
 * xodim ma'lumoti javobga hech qachon chiqmaydi.
 */
export interface PublicStoreSource {
  id: number;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'BLOCKED';
  phone: string | null;
  address: string | null;
  onlineOrdersEnabled: boolean;
  onlineBranchId: number | null;
  planAllowsOnlineOrders: boolean;
  deliveryEnabled: boolean;
  deliveryFee: number;
  minOrderAmount: number;
}

export interface PublicStore {
  name: string;
  slug: string;
  phone: string | null;
  address: string | null;
  acceptsOrders: boolean;
  deliveryEnabled: boolean;
  deliveryFee: number;
  minOrderAmount: number;
}

export interface PublicProductSource {
  id: number;
  storeId: number;
  name: string;
  unit: Unit;
  price: number;
  description: string | null;
  imageUrl: string | null;
  category: { id: number; name: string } | null;
  isActive: boolean;
  showOnline: boolean;
  /** `onlineBranchId` filialidagi bo'sh qoldiq (quantity − reserved). */
  availableInOnlineBranch: number;
}

export interface PublicProduct {
  id: number;
  name: string;
  unit: Unit;
  price: number;
  description: string | null;
  imageUrl: string | null;
  categoryId: number | null;
  inStock: boolean;
}

/** Do'kon yo'q yoki bloklangan bo'lsa — 404 (api.md 4.12). */
export function assertStoreVisible(store: PublicStoreSource | null | undefined): PublicStoreSource {
  if (!store || store.status !== 'ACTIVE') {
    throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, "Do'kon topilmadi");
  }
  return store;
}

/**
 * Buyurtma qabul qilinadimi: onlayn buyurtma yoqilgan VA tarif ruxsat beradi
 * VA onlayn filial tanlangan.
 */
export function computeAcceptsOrders(store: PublicStoreSource): boolean {
  return store.onlineOrdersEnabled && store.planAllowsOnlineOrders && store.onlineBranchId !== null;
}

/** Faqat ochiq maydonlarni qoldiradi — id, sozlama va tarif javobga chiqmaydi. */
export function toPublicStore(store: PublicStoreSource): PublicStore {
  return {
    name: store.name,
    slug: store.slug,
    phone: store.phone,
    address: store.address,
    acceptsOrders: computeAcceptsOrders(store),
    deliveryEnabled: store.deliveryEnabled,
    deliveryFee: store.deliveryFee,
    minOrderAmount: store.minOrderAmount,
  };
}

/** Vitrinada faqat faol va `showOnline` tovarlar ko'rinadi. */
export function isProductVisible(product: PublicProductSource): boolean {
  return product.isActive && product.showOnline;
}

/** Aniq qoldiq o'rniga faqat `inStock: true/false`. */
export function toPublicProduct(product: PublicProductSource): PublicProduct {
  return {
    id: product.id,
    name: product.name,
    unit: product.unit,
    price: product.price,
    description: product.description,
    imageUrl: product.imageUrl,
    categoryId: product.category?.id ?? null,
    inStock: product.availableInOnlineBranch > 0,
  };
}

/** Do'kon tovarlaridan ko'rinadiganlarini ajratadi va categoryId / search bo'yicha filtrlaydi. */
export function filterPublicProducts(
  storeId: number,
  products: PublicProductSource[],
  query: { categoryId?: number; search?: string },
): PublicProductSource[] {
  const search = query.search?.trim().toLowerCase() ?? '';
  return products.filter((product) => {
    if (product.storeId !== storeId) return false;
    if (!isProductVisible(product)) return false;
    if (query.categoryId !== undefined && product.category?.id !== query.categoryId) return false;
    if (search && !product.name.toLowerCase().includes(search)) return false;
    return true;
  });
}

/** Vitrinadagi tovari bor toifalar (takrorlanmas, id bo'yicha tartibli). */
export function collectPublicCategories(
  storeId: number,
  products: PublicProductSource[],
): { id: number; name: string }[] {
  const byId = new Map<number, string>();
  for (const product of products) {
    if (product.storeId !== storeId || !isProductVisible(product) || !product.category) continue;
    byId.set(product.category.id, product.category.name);
  }
  return [...byId.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([id, name]) => ({ id, name }));
}
