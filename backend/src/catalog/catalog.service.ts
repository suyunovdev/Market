import { Injectable, NotFoundException } from '@nestjs/common';
import type { Role } from '../generated/prisma/client.js';
import { buildImportTemplate } from '../media/import-template.js';
import { readImportFile } from '../media/excel-file.js';
import { buildImportPlan, type ExistingProduct } from '../media/import-plan.js';
import { AppException, ErrorCode } from '../common/errors.js';

/** T-44: import javobi (docs/api.md 4.5). */
export interface ImportSummary {
  created: number;
  updated: number;
  skipped: number;
  errors: { row: number; message: string }[];
}
import { internalEan13 } from './ean13.js';
import { assertQuantityValid } from './quantity.js';
import {
  CategoryDto,
  CreateCategoryDto,
  CreateProductDto,
  ProductDto,
  ProductQueryDto,
  Unit,
  UpdateCategoryDto,
  UpdateProductDto,
} from './dto/index.js';

/**
 * KATALOG — KONTRAKT (T-14, 24.12).
 * Bu qadamda faqat shakl kelishiladi: endpoint yo'llari, so'rov va javob DTO'lari.
 * Hozircha hamma metod soxta javob qaytaradi. Haqiqiy Prisma logikasi keyingi PR'da.
 */
@Injectable()
export class CatalogService {
  // ---------- Toifalar ----------

  listCategories(includeInactive: boolean): Promise<CategoryDto[]> {
    void includeInactive;
    return Promise.resolve([this.fakeCategory()]);
  }

  createCategory(dto: CreateCategoryDto): Promise<CategoryDto> {
    return Promise.resolve(
      this.patch(this.fakeCategory(), {
        name: dto.name,
        sortOrder: dto.sortOrder ?? 0,
        productCount: 0,
      }),
    );
  }

  updateCategory(id: number, dto: UpdateCategoryDto): Promise<CategoryDto> {
    return Promise.resolve(
      this.patch(this.fakeCategory(), Object.assign({}, dto, { id })),
    );
  }

  // ---------- Tovarlar ----------

  listProducts(query: ProductQueryDto): Promise<{ items: ProductDto[]; total: number }> {
    void query;
    return Promise.resolve({ items: [this.fakeProduct(null)], total: 1 });
  }

  findByBarcode(barcode: string, branchId?: number): Promise<ProductDto> {
    return Promise.resolve(
      this.patch(this.fakeProduct(branchId ?? null), { barcode }),
    );
  }

  getProduct(id: number, branchId?: number, role?: Role): Promise<ProductDto> {
    void role; // Keyingi PR'da: CASHIER uchun tannarx (costPrice) yopiladi.
    return Promise.resolve(this.patch(this.fakeProduct(branchId ?? null), { id }));
  }

  createProduct(dto: CreateProductDto): Promise<ProductDto> {
    if (dto.minStock !== undefined) {
      assertQuantityValid(dto.unit, dto.minStock, 'minStock');
    }
    return Promise.resolve(
      this.patch(this.fakeProduct(null), {
        name: dto.name,
        unit: dto.unit,
        salePrice: dto.salePrice,
        barcode: dto.barcode ?? null,
        sku: dto.sku ?? null,
        minStock: dto.minStock ?? null,
        showOnline: dto.showOnline ?? false,
        description: dto.description ?? null,
      }),
    );
  }

  updateProduct(id: number, dto: UpdateProductDto): Promise<ProductDto> {
    if (dto.minStock !== undefined) {
      // Keyingi PR'da birlik bazadan olinadi; hozircha DTO'dagi yoki soxta PIECE.
      assertQuantityValid(dto.unit ?? Unit.PIECE, dto.minStock, 'minStock');
    }
    return Promise.resolve(
      this.patch(this.fakeProduct(null), Object.assign({}, dto, { id })),
    );
  }

  generateBarcode(id: number): Promise<ProductDto> {
    return Promise.resolve(
      this.patch(this.fakeProduct(null), { id, barcode: internalEan13(id) }),
    );
  }

  /** T-44: import uchun namunaviy `.xlsx` fayl (bazaga tegmaydi). */
  importTemplate(): Promise<Buffer> {
    return buildImportTemplate();
  }

  /**
   * T-44 `dryRun`: faylni o'qib, hech narsa yozmasdan rejani qaytaradi.
   * Bazadagi mavjud tovarlar T-05 dan keyin o'qiladi; hozircha ro'yxat bo'sh.
   */
  async previewImport(data: Buffer): Promise<ImportSummary> {
    const read = await readImportFile(data);
    if (!read.ok) {
      throw new AppException(ErrorCode.FILE_TYPE_NOT_ALLOWED, 415, read.message);
    }
    const existing: ExistingProduct[] = [];
    const plan = buildImportPlan(read.rows, existing);
    return {
      created: plan.created,
      updated: plan.updated,
      skipped: plan.skipped,
      errors: plan.errors,
    };
  }

  /** TZ 7-bo'lim: Muhammadali (T-33) sotuvda ishlatadi — 26.12 kelishiladi. */
  getForSale(
    productIds: number[],
  ): Promise<
    {
      id: number;
      name: string;
      unit: Unit;
      salePrice: number;
      costPrice: number;
      isActive: boolean;
      showOnline: boolean;
    }[]
  > {
    void productIds;
    throw new NotFoundException({
      statusCode: 404,
      code: 'NOT_FOUND',
      message: 'Kontrakt stub: hali yozilmagan',
    });
  }

  // ---------- Yordamchilar va soxta javoblar ----------

  /** `undefined` maydonlarni tashlab, bazaviy obyektga qo'shadi. */
  private patch<T extends object>(base: T, change: object): T {
    const clean = Object.fromEntries(
      Object.entries(change).filter(([, value]) => value !== undefined),
    );
    return Object.assign(base, clean);
  }

  private fakeCategory(): CategoryDto {
    return Object.assign(new CategoryDto(), {
      id: 1,
      name: 'Ichimliklar',
      sortOrder: 0,
      isActive: true,
      productCount: 0,
    });
  }

  private fakeProduct(branchId: number | null): ProductDto {
    const now = new Date().toISOString();
    return Object.assign(new ProductDto(), {
      id: 41,
      name: 'Coca-Cola 1,5 l',
      category: { id: 1, name: 'Ichimliklar' },
      barcode: '200000000417',
      sku: 'CC-15',
      unit: Unit.PIECE,
      salePrice: 10000,
      costPrice: 7500,
      minStock: 5,
      showOnline: false,
      description: null,
      imageUrl: null,
      isActive: true,
      stock: branchId ? { quantity: 24, reserved: 2, available: 22 } : null,
      createdAt: now,
      updatedAt: now,
    });
  }
}
