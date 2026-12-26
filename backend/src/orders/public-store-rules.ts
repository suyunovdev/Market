import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';

/**
 * T-58: ochiq vitrina qoidalari.
 * Sof funksiyalar — bazaga tegmaydi, shuning uchun test qilish oson.
 * Ma'lumotni `StorefrontService` Prisma'dan olib keladi (T-05 dan keyin).
 */

/** Do'kondan vitrinaga kerakli maydonlar (arxitektura.md — Store). */
export interface StorefrontStore {
  id: number;
  name: string;
  slug: string;
  status: 'ACTIVE' | 'BLOCKED';
  phone: string | null;
  address: string | null;
  onlineOrdersEnabled: boolean;
  onlineBranchId: number | null;
  deliveryEnabled: boolean;
  deliveryFee: number;
  minOrderAmount: number;
}

/** Tovar + `onlineBranchId` filialdagi qoldiq (bo'sh = quantity − reserved). */
export interface StorefrontProductRow {
  id: number;
  name: string;
  unit: string;
  salePrice: number;
  costPrice: number;
  description: string | null;
  imageKey: string | null;
  categoryId: number | null;
  isActive: boolean;
  showOnline: boolean;
  quantity: number;
  reserved: number;
}

/** Do'kon yo'q yoki bloklangan bo'lsa vitrina ko'rinmaydi → 404. */
export function assertStoreVisible(
  store: StorefrontStore | null | undefined,
): StorefrontStore {
  if (!store || store.status === 'BLOCKED') {
    throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, "Do'kon topilmadi");
  }
  return store;
}

/**
 * Buyurtma qabul qilinadimi: sozlama yoqilgan + tarif ruxsat beradi + onlayn filial bor.
 * Uchtasi ham bajarilishi shart — bittasi yo'q bo'lsa `false`.
 */
export function storeAcceptsOrders(
  store: StorefrontStore,
  planAllowsOnlineOrders: boolean,
): boolean {
  return (
    store.onlineOrdersEnabled &&
    planAllowsOnlineOrders &&
    store.onlineBranchId !== null
  );
}

/** Vitrinaga faqat faol va `showOnline` tovarlar chiqadi. */
export function isPublicProduct(row: StorefrontProductRow): boolean {
  return row.isActive && row.showOnline;
}

/** Bo'sh qoldiq: sotilishi mumkin bo'lgan miqdor. */
export function availableQty(row: Pick<StorefrontProductRow, 'quantity' | 'reserved'>): number {
  return row.quantity - row.reserved;
}

/** Qidiruv va toifa bo'yicha filtr (vitrina ro'yxati uchun). */
export function matchesStorefrontFilter(
  row: StorefrontProductRow,
  filter: { categoryId?: number; search?: string },
): boolean {
  if (filter.categoryId !== undefined && row.categoryId !== filter.categoryId) {
    return false;
  }
  const search = filter.search?.trim().toLowerCase();
  if (search && !row.name.toLowerCase().includes(search)) {
    return false;
  }
  return true;
}

/** PublicProduct javobi — tannarx, aniq qoldiq va xodim ma'lumoti CHIQMAYDI. */
export function toPublicProduct(row: StorefrontProductRow): {
  id: number;
  name: string;
  unit: string;
  price: number;
  description: string | null;
  imageUrl: string | null;
  categoryId: number | null;
  inStock: boolean;
} {
  return {
    id: row.id,
    name: row.name,
    unit: row.unit,
    price: row.salePrice,
    description: row.description,
    imageUrl: row.imageKey ? `/api/public/images/${row.imageKey}` : null,
    categoryId: row.categoryId,
    inStock: availableQty(row) > 0,
  };
}

/** Vitrinadagi tovari bor toifalar: takrorlanmas `categoryId` lar. */
export function publicCategoryIds(rows: StorefrontProductRow[]): number[] {
  const ids = new Set<number>();
  for (const row of rows) {
    if (isPublicProduct(row) && row.categoryId !== null) {
      ids.add(row.categoryId);
    }
  }
  return [...ids];
}
