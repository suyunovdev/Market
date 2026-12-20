import { Injectable } from '@nestjs/common';
import {
  CreateReceiptDto,
  DocStatus,
  MovementType,
  PosProductDto,
  ReceiptQueryDto,
  StockListQueryDto,
  StockMovementQueryDto,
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

  listStock(query: StockListQueryDto): Promise<{ items: StockRowDto[]; total: number }> {
    void query;
    return Promise.resolve({ items: [this.fakeStockRow()], total: 1 });
  }

  listMovements(
    query: StockMovementQueryDto,
  ): Promise<{ items: StockRowDto[] | unknown[]; total: number }> {
    void query;
    return Promise.resolve({
      items: [
        {
          id: 120,
          type: MovementType.RECEIPT,
          product: this.product,
          branch: this.branch,
          quantity: 10,
          balanceAfter: 24,
          unitCost: 2000,
          refType: 'RECEIPT',
          refId: 7,
          refNumber: 12,
          user: this.user,
          createdAt: new Date().toISOString(),
        },
      ],
      total: 1,
    });
  }

  listPosCatalog(): Promise<PosProductDto[]> {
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

  listReceipts(query: ReceiptQueryDto): Promise<{ items: StockReceiptDto[]; total: number }> {
    void query;
    return Promise.resolve({ items: [this.fakeReceipt()], total: 1 });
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
    patch: Partial<Pick<StockReceiptDto, 'status' | 'note' | 'postedAt' | 'postedBy'>> = {},
  ): StockReceiptDto {
    return {
      id,
      number: 12,
      branch: this.branch,
      supplier: { id: 5, name: 'Baraka Optom' },
      status: patch.status ?? DocStatus.DRAFT,
      total: 20000,
      note: patch.note ?? null,
      items: [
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
