import { Injectable } from '@nestjs/common';
import { paginate, type Paginated } from '../common/dto/pagination.dto.js';
import {
  CreateInventoryDto,
  CreateReceiptDto,
  CreateTransferDto,
  CreateWriteOffDto,
  DocStatus,
  InventoryDto,
  InventoryQueryDto,
  MovementType,
  PatchInventoryItemsDto,
  PosProductDto,
  ReceiptQueryDto,
  StockListQueryDto,
  StockListResponseDto,
  StockMovementQueryDto,
  StockMovementRowDto,
  StockReceiptDto,
  StockRowDto,
  StockTransferDto,
  TransferQueryDto,
  Unit,
  WriteOffDto,
  WriteOffQueryDto,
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

  // ---------- T-32: hisobdan chiqarish ----------
  // Qoidalar `write-off-rules.ts` da tayyor (testlar bilan); Prisma yozuvi T-05 dan keyin:
  // bitta tranzaksiyada WriteOff + `apply(WRITE_OFF, −qty, unitCost = tannarx)`.

  listWriteOffs(query: WriteOffQueryDto): Promise<Paginated<WriteOffDto>> {
    return Promise.resolve(paginate([this.fakeWriteOff()], 1, query));
  }

  createWriteOff(dto: CreateWriteOffDto): Promise<WriteOffDto> {
    const base = this.fakeWriteOff();
    return Promise.resolve({
      id: base.id,
      number: base.number,
      branch: base.branch,
      reason: dto.reason,
      items: dto.items.map((item) => ({
        productId: item.productId,
        productName: this.product.name,
        unit: this.product.unit,
        quantity: item.quantity,
        unitCost: 7500,
      })),
      createdBy: base.createdBy,
      createdAt: base.createdAt,
    });
  }

  // ---------- T-32: inventarizatsiya ----------
  // Farq hisobi `inventory-diff.ts` da tayyor; Prisma yozuvi T-05 dan keyin.

  listInventories(query: InventoryQueryDto): Promise<Paginated<InventoryDto>> {
    return Promise.resolve(paginate([this.fakeInventory({ items: [] })], 1, query));
  }

  createInventory(dto: CreateInventoryDto): Promise<InventoryDto> {
    return Promise.resolve(this.fakeInventory({ note: dto.note ?? null }));
  }

  getInventory(id: number): Promise<InventoryDto> {
    return Promise.resolve(this.fakeInventory({ id }));
  }

  patchInventoryItems(id: number, dto: PatchInventoryItemsDto): Promise<InventoryDto> {
    const counted = new Map(dto.items.map((item) => [item.productId, item.countedQty]));
    const base = this.fakeInventory({ id });
    const items = base.items.map((item) => {
      const countedQty = counted.has(item.productId)
        ? (counted.get(item.productId) as number)
        : item.countedQty;
      return {
        productId: item.productId,
        productName: item.productName,
        unit: item.unit,
        currentQty: item.currentQty,
        countedQty,
        expectedQty: item.expectedQty,
        difference: item.difference,
      };
    });
    return Promise.resolve(this.fakeInventory({ id, items }));
  }

  completeInventory(id: number): Promise<InventoryDto> {
    return Promise.resolve(
      this.fakeInventory({
        id,
        status: DocStatus.POSTED,
        postedAt: new Date().toISOString(),
        complete: true,
      }),
    );
  }

  cancelInventory(id: number): Promise<InventoryDto> {
    return Promise.resolve(this.fakeInventory({ id, status: DocStatus.CANCELLED }));
  }

  // ---------- T-45: filiallararo ko'chirish ----------
  // Filial va qoldiq tekshiruvi `transfer-rules.ts` da tayyor; Prisma yozuvi T-05 dan keyin:
  // bitta tranzaksiyada StockTransfer + `planTransferMovements()` bo'yicha apply() juftlari.

  listTransfers(query: TransferQueryDto): Promise<Paginated<StockTransferDto>> {
    return Promise.resolve(paginate([this.fakeTransfer(6)], 1, query));
  }

  createTransfer(dto: CreateTransferDto): Promise<StockTransferDto> {
    return Promise.resolve(
      this.fakeTransfer(6, {
        note: dto.note ?? null,
        items: dto.items.map((item) => ({
          productId: item.productId,
          productName: this.product.name,
          unit: this.product.unit,
          quantity: item.quantity,
        })),
      }),
    );
  }

  // ---------- Soxta namunalar (kontrakt shakli uchun) ----------

  private fakeTransfer(
    id: number,
    patch: Partial<Pick<StockTransferDto, 'note' | 'items'>> = {},
  ): StockTransferDto {
    return {
      id,
      number: 2,
      fromBranch: this.branch,
      toBranch: { id: 2, name: 'Chilonzor filiali' },
      note: patch.note ?? null,
      items: patch.items ?? [
        {
          productId: this.product.id,
          productName: this.product.name,
          unit: this.product.unit,
          quantity: 4,
        },
      ],
      createdBy: this.user,
      createdAt: new Date().toISOString(),
    };
  }

  private fakeWriteOff(): WriteOffDto {
    return {
      id: 3,
      number: 5,
      branch: this.branch,
      reason: "Muddati o'tgan",
      items: [
        {
          productId: this.product.id,
          productName: this.product.name,
          unit: this.product.unit,
          quantity: 2,
          unitCost: 7500,
        },
      ],
      createdBy: this.user,
      createdAt: new Date().toISOString(),
    };
  }

  private fakeInventory(
    patch: Partial<InventoryDto> & { complete?: boolean } = {},
  ): InventoryDto {
    const currentQty = 9;
    const items =
      patch.items ??
      [
        {
          productId: this.product.id,
          productName: this.product.name,
          unit: this.product.unit,
          currentQty,
          countedQty: 8 as number | null,
          expectedQty: null as number | null,
          difference: null as number | null,
        },
      ];
    const withDiffs = patch.complete
      ? items.map((item) => ({
          productId: item.productId,
          productName: item.productName,
          unit: item.unit,
          currentQty: item.currentQty,
          countedQty: item.countedQty,
          expectedQty: item.currentQty,
          difference: item.countedQty === null ? null : item.countedQty - item.currentQty,
        }))
      : items;
    return {
      id: patch.id ?? 4,
      number: 8,
      branch: this.branch,
      category: { id: 2, name: 'Ichimliklar' },
      status: patch.status ?? DocStatus.DRAFT,
      note: patch.note ?? null,
      items: withDiffs,
      countedCount: withDiffs.filter((item) => item.countedQty !== null).length,
      totalCount: withDiffs.length,
      createdBy: this.user,
      createdAt: new Date().toISOString(),
      postedAt: patch.postedAt ?? null,
    };
  }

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
