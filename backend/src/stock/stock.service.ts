import { Injectable } from '@nestjs/common';
import { paginate, type Paginated } from '../common/dto/pagination.dto.js';
import {
  CreateReceiptDto,
  DocStatus,
  MovementType,
  PosProductDto,
  ReceiptQueryDto,
  StockListQueryDto,
  StockListResponseDto,
  StockMovementQueryDto,
  StockMovementRowDto,
  StockReceiptDto,
  StockRowDto,
  Unit,
} from './dto/index.js';

/**
 * OMBOR — KONTRAKT (T-27, 31.12).
 * Faqat shakl: endpoint yo'llari, so'rov va javob DTO'lari.
 * Hozircha hamma metod soxta javob qaytaradi. Haqiqiy Prisma logikasi T-05 dan keyin:
 * `apply()` qatorni `SELECT … FOR UPDATE` bilan qulflaydi, `StockMovement` yozadi.
 */
@Injectable()
export class StockService {
  private readonly branch = { id: 1, name: 'Asosiy filial' };
  private readonly user = { id: 1, fullName: 'Husanjon Karimov' };
  private readonly product = {
    id: 41,
    name: 'Coca-Cola 1,5 l',
    barcode: '200000000417',
    unit: Unit.PIECE,
  };

  listStock(query: StockListQueryDto): Promise<StockListResponseDto> {
    const row = this.fakeStockRow();
    return Promise.resolve({
      ...paginate([row], 1, query),
      totals: { value: row.value },
    });
  }

  listMovements(query: StockMovementQueryDto): Promise<Paginated<StockMovementRowDto>> {
    const row: StockMovementRowDto = {
      id: 120,
      type: MovementType.RECEIPT,
      product: { id: this.product.id, name: this.product.name, unit: this.product.unit },
      branch: this.branch,
      quantity: 10,
      balanceAfter: 24,
      unitCost: 2000,
      refType: 'RECEIPT',
      refId: 7,
      refNumber: 12,
      user: this.user,
      createdAt: new Date().toISOString(),
    };
    return Promise.resolve(paginate([row], 1, query));
  }

  listPosCatalog(branchId?: number): Promise<PosProductDto[]> {
    void branchId;
    return Promise.resolve([
      {
        id: 41,
        name: 'Coca-Cola 1,5 l',
        barcode: '200000000417',
        unit: Unit.PIECE,
        salePrice: 10000,
        categoryId: 2,
        available: 22,
        imageUrl: null,
      },
    ]);
  }

  listReceipts(query: ReceiptQueryDto): Promise<Paginated<StockReceiptDto>> {
    // Ro'yxatda `items` bo'sh massiv bo'ladi (api.md 4.6) — qatorlarni faqat GET :id beradi.
    return Promise.resolve(paginate([this.fakeReceipt(7, { items: [] })], 1, query));
  }

  getReceipt(id: number): Promise<StockReceiptDto> {
    return Promise.resolve(this.fakeReceipt(id));
  }

  createReceipt(dto: CreateReceiptDto): Promise<StockReceiptDto> {
    return Promise.resolve(this.fakeReceipt(7, { note: dto.note ?? null }));
  }

  replaceReceipt(id: number, dto: CreateReceiptDto): Promise<StockReceiptDto> {
    return Promise.resolve(this.fakeReceipt(id, { note: dto.note ?? null }));
  }

  postReceipt(id: number): Promise<StockReceiptDto> {
    return Promise.resolve(
      this.fakeReceipt(id, {
        status: DocStatus.POSTED,
        postedAt: new Date().toISOString(),
        postedBy: this.user,
      }),
    );
  }

  cancelReceipt(id: number): Promise<StockReceiptDto> {
    return Promise.resolve(this.fakeReceipt(id, { status: DocStatus.CANCELLED }));
  }

  // ---------- Soxta namunalar (kontrakt shakli uchun) ----------

  private fakeStockRow(): StockRowDto {
    return {
      product: this.product,
      branch: this.branch,
      quantity: 24,
      reserved: 2,
      available: 22,
      minStock: 5,
      isLow: false,
      costPrice: 7500,
      value: 180000,
    };
  }

  private fakeReceipt(
    id = 7,
    patch: Partial<Pick<StockReceiptDto, 'status' | 'note' | 'postedAt' | 'postedBy' | 'items'>> = {},
  ): StockReceiptDto {
    return {
      id,
      number: 12,
      branch: this.branch,
      supplier: { id: 5, name: 'Baraka Optom' },
      status: patch.status ?? DocStatus.DRAFT,
      total: 20000,
      note: patch.note ?? null,
      items: patch.items ?? [
        {
          id: 101,
          productId: 41,
          productName: 'Coca-Cola 1,5 l',
          unit: Unit.PIECE,
          quantity: 10,
          unitCost: 2000,
          amount: 20000,
        },
      ],
      createdBy: this.user,
      createdAt: new Date().toISOString(),
      postedAt: patch.postedAt ?? null,
      postedBy: patch.postedBy ?? null,
    };
  }
}
