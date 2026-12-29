import { Injectable } from '@nestjs/common';
import { paginate, type Paginated } from '../common/dto/pagination.dto.js';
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
import {
  PublicCategoryDto,
  PublicProductDto,
  PublicProductQueryDto,
  PublicStoreDto,
} from './dto/index.js';

/**
 * T-58: vitrina ochiq API.
 * Hozir soxta namunalar qaytaradi (kontrakt shakli uchun).
 * T-05 (Store, Product, Stock jadvallari) va `plans/` (T-26) tayyor bo'lgach:
 * 1) slug bo'yicha xom `PrismaService` bilan do'kon topiladi;
 * 2) qolgan so'rovlar `tenantPrisma.runAs(store.id, ...)` ichida bajariladi;
 * 3) tarif ruxsati `plans` dan olinadi.
 */
@Injectable()
export class StorefrontService {
  private readonly store: StorefrontStore = {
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
  };

  private readonly categories: PublicCategoryDto[] = [
    { id: 1, name: 'Ichimliklar' },
    { id: 2, name: "Shirinliklar" },
    { id: 3, name: 'Boshqa' },
  ];

  private readonly products: StorefrontProductRow[] = [
    {
      id: 41,
      name: 'Coca-Cola 1,5 l',
      unit: 'PIECE',
      salePrice: 12000,
      costPrice: 9000,
      description: 'Gazli ichimlik, 1,5 litr',
      imageKey: null,
      categoryId: 1,
      isActive: true,
      showOnline: true,
      quantity: 10,
      reserved: 0,
    },
    {
      id: 42,
      name: 'Fanta 1,5 l',
      unit: 'PIECE',
      salePrice: 12000,
      costPrice: 9000,
      description: null,
      imageKey: null,
      categoryId: 1,
      isActive: true,
      showOnline: true,
      quantity: 3,
      reserved: 3,
    },
    {
      id: 43,
      name: 'Shokolad "Oltin vodiy"',
      unit: 'PIECE',
      salePrice: 15000,
      costPrice: 11000,
      description: null,
      imageKey: null,
      categoryId: 2,
      isActive: true,
      showOnline: true,
      quantity: 7,
      reserved: 1,
    },
    {
      id: 44,
      name: 'Vitrinaga chiqarilmagan tovar',
      unit: 'PIECE',
      salePrice: 5000,
      costPrice: 3000,
      description: null,
      imageKey: null,
      categoryId: 3,
      isActive: true,
      showOnline: false,
      quantity: 20,
      reserved: 0,
    },
  ];

  getStore(slug: string): Promise<PublicStoreDto> {
    const store = assertStoreVisible(this.findStore(slug));
    return Promise.resolve({
      name: store.name,
      slug: store.slug,
      phone: store.phone,
      address: store.address,
      acceptsOrders: storeAcceptsOrders(store, this.planAllowsOnlineOrders()),
      deliveryEnabled: store.deliveryEnabled,
      deliveryFee: store.deliveryFee,
      minOrderAmount: store.minOrderAmount,
    });
  }

  listCategories(slug: string): Promise<PublicCategoryDto[]> {
    assertStoreVisible(this.findStore(slug));
    const ids = new Set(publicCategoryIds(this.products));
    return Promise.resolve(this.categories.filter((c) => ids.has(c.id)));
  }

  listProducts(slug: string, query: PublicProductQueryDto): Promise<Paginated<PublicProductDto>> {
    assertStoreVisible(this.findStore(slug));
    const visible = this.products
      .filter(isPublicProduct)
      .filter((row) =>
        matchesStorefrontFilter(row, { categoryId: query.categoryId, search: query.search }),
      )
      .map((row) => toPublicProduct(row) as PublicProductDto);
    const start = query.skip;
    return Promise.resolve(paginate(visible.slice(start, start + query.take), visible.length, query));
  }

  /**
   * T-59: buyurtma yaratish AYNAN shu do'kon va tovarlardan foydalanadi (bitta manba).
   * Band qilish/sotuv `productRows` dagi qatorlarni o'zgartirsa — vitrina ham darhol ko'radi.
   */
  findStoreForOrders(slug: string): StorefrontStore | null {
    return this.findStore(slug);
  }

  get productRows(): StorefrontProductRow[] {
    return this.products;
  }

  /** T-26: `plans.features.onlineOrders` o'qilgach haqiqiy qiymat qaytaradi. */
  planAllowsOnlineOrders(): boolean {
    return true;
  }

  /** Bazagacha: faqat "bloklangan" slug 404 beradi (boshqa har qanday slug — demo do'kon). */
  private findStore(slug: string): StorefrontStore | null {
    return slug === 'bloklangan' ? null : { ...this.store, slug };
  }
}
