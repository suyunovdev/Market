import { Injectable } from '@nestjs/common';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import { paginate, type Paginated } from '../common/dto/pagination.dto.js';
import type {
  CreateReturnDto,
  ListReturnsQueryDto,
  SaleReturnDto,
} from './dto/return.dto.js';

export interface ReturnReceipt {
  storeName: string;
  storePhone: string | null;
  storeAddress: string | null;
  branchName: string;
  receiptNo: string;
  createdAt: string;
  cashier: string;
  customer: string | null;
  lines: {
    name: string;
    unit: 'PIECE' | 'KG' | 'LITER' | 'METER';
    quantity: number;
    unitPrice: number;
    amount: number;
  }[];
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  payments: { method: 'CASH' | 'CARD' | 'TRANSFER' | 'DEBT'; amount: number }[];
  cashReceived: number | null;
  change: number | null;
  customerDebtAfter: number | null;
  footer: string | null;
  width: 58 | 80;
}

/**
 * Qaytarish moduli (T-46 kontrakt).
 *
 * Eslatma: T-05 (SaleReturn, SaleReturnItem), T-06 (IdempotencyKey, counters, quantity),
 * T-13 (TenantPrismaService), T-15 (ShiftsService.requireOpenShift), T-27 (StockService)
 * va T-28 (CustomersService.getDebt) main branch'ga qo'shilgach tranzaksion logika ulanadi.
 */
@Injectable()
export class ReturnsService {
  async create(
    user: CurrentUserPayload,
    saleId: number,
    _idempotencyKey: string,
    dto: CreateReturnDto,
  ): Promise<{ saleReturn: SaleReturnDto; isDuplicate: boolean }> {
    const saleReturn: SaleReturnDto = {
      id: 1,
      number: 1,
      saleId,
      saleNumber: 128,
      refundMethod: dto.refundMethod,
      amount: 10_000,
      reason: dto.reason.trim(),
      items: dto.items.map((item) => ({
        saleItemId: item.saleItemId,
        productName: 'Namuna tovar',
        quantity: item.quantity,
        amount: 10_000,
      })),
      cashier: { id: user.id, fullName: user.fullName },
      createdAt: new Date().toISOString(),
    };
    return { saleReturn, isDuplicate: false };
  }

  async findBySale(user: CurrentUserPayload, saleId: number): Promise<SaleReturnDto[]> {
    return [
      {
        id: 1,
        number: 1,
        saleId,
        saleNumber: 128,
        refundMethod: 'CASH',
        amount: 10_000,
        reason: 'Namuna qaytarish',
        items: [{ saleItemId: 1, productName: 'Namuna tovar', quantity: 1, amount: 10_000 }],
        cashier: { id: user.id, fullName: user.fullName },
        createdAt: new Date().toISOString(),
      },
    ];
  }

  async list(
    user: CurrentUserPayload,
    query: ListReturnsQueryDto,
  ): Promise<Paginated<SaleReturnDto>> {
    const items = await this.findBySale(user, 1);
    return paginate(items, items.length, query);
  }

  async getReceipt(user: CurrentUserPayload, returnId: number): Promise<ReturnReceipt> {
    return {
      storeName: 'Baraka market',
      storePhone: '+998901234567',
      storeAddress: 'Toshkent sh.',
      branchName: 'Asosiy filial',
      receiptNo: `№ ${String(returnId).padStart(6, '0')}`,
      createdAt: new Date().toISOString(),
      cashier: user.fullName,
      customer: null,
      lines: [
        {
          name: 'Namuna tovar',
          unit: 'PIECE',
          quantity: -1,
          unitPrice: 10_000,
          amount: -10_000,
        },
      ],
      subtotal: -10_000,
      discountAmount: 0,
      deliveryFee: 0,
      total: -10_000,
      payments: [{ method: 'CASH', amount: -10_000 }],
      cashReceived: null,
      change: null,
      customerDebtAfter: null,
      footer: 'Qaytarish cheki',
      width: 80,
    };
  }
}
