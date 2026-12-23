import { Injectable } from '@nestjs/common';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import { paginate } from '../common/dto/pagination.dto.js';
import type {
  ListSalesQueryDto,
  ReceiptDto,
  SalesListResponseDto,
  SaleShortDto,
} from './dto/sale-query.dto.js';
import { buildReceipt } from './receipt-builder.js';

export interface SaleDetail {
  id: number;
  number: number;
  source: 'POS' | 'ONLINE';
  orderId: number | null;
  branch: { id: number; name: string };
  shiftId: number;
  cashier: { id: number; fullName: string };
  customer: {
    id: number;
    fullName: string;
    phone: string;
    debt: number;
    debtLimit: number | null;
  } | null;
  items: {
    id: number;
    productId: number;
    productName: string;
    unit: 'PIECE' | 'KG' | 'LITER' | 'METER';
    quantity: number;
    unitPrice: number;
    amount: number;
    returnedQty: number;
  }[];
  subtotal: number;
  discountAmount: number;
  discountReason: string | null;
  deliveryFee: number;
  total: number;
  cashAmount: number;
  cardAmount: number;
  transferAmount: number;
  debtAmount: number;
  cashReceived: number | null;
  returnedAmount: number;
  createdAt: string;
}

/**
 * Sotuvlar ro'yxati va chek moduli (T-34 kontrakt).
 *
 * Eslatma: T-05 (Sale, SaleItem, SaleReturn, Store), T-13 (TenantPrismaService) va
 * T-28 (CustomersService.getDebt) main branch'ga qo'shilgach bazadan o'qish ulanadi.
 */
@Injectable()
export class SalesQueryService {
  async list(user: CurrentUserPayload, query: ListSalesQueryDto): Promise<SalesListResponseDto> {
    const item: SaleShortDto = {
      id: 1,
      number: query.number ?? 128,
      source: query.source ?? 'POS',
      cashier: { id: user.id, fullName: user.fullName },
      customer: null,
      itemsCount: 1,
      total: 24_000,
      returnedAmount: 0,
      createdAt: new Date().toISOString(),
    };

    const paginated = paginate([item], 1, query);
    return {
      ...paginated,
      totals: { count: 1, total: item.total },
    };
  }

  async findById(user: CurrentUserPayload, id: number): Promise<SaleDetail> {
    return {
      id,
      number: 128,
      source: 'POS',
      orderId: null,
      branch: { id: 1, name: 'Asosiy filial' },
      shiftId: 1,
      cashier: { id: user.id, fullName: user.fullName },
      customer: null,
      items: [
        {
          id: 1,
          productId: 41,
          productName: 'Coca-Cola 1,5 l',
          unit: 'PIECE',
          quantity: 2,
          unitPrice: 12_000,
          amount: 24_000,
          returnedQty: 0,
        },
      ],
      subtotal: 24_000,
      discountAmount: 0,
      discountReason: null,
      deliveryFee: 0,
      total: 24_000,
      cashAmount: 24_000,
      cardAmount: 0,
      transferAmount: 0,
      debtAmount: 0,
      cashReceived: 30_000,
      returnedAmount: 0,
      createdAt: new Date().toISOString(),
    };
  }

  async getReceipt(user: CurrentUserPayload, id: number): Promise<ReceiptDto> {
    const sale = await this.findById(user, id);
    return buildReceipt({
      storeName: 'Baraka market',
      storePhone: '+998901234567',
      storeAddress: 'Toshkent sh.',
      branchName: sale.branch.name,
      saleNumber: sale.number,
      createdAt: sale.createdAt,
      cashierName: sale.cashier.fullName,
      customerName: sale.customer?.fullName ?? null,
      lines: sale.items.map((item) => ({
        name: item.productName,
        unit: item.unit,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        amount: item.amount,
      })),
      subtotal: sale.subtotal,
      discountAmount: sale.discountAmount,
      deliveryFee: sale.deliveryFee,
      total: sale.total,
      cashAmount: sale.cashAmount,
      cardAmount: sale.cardAmount,
      transferAmount: sale.transferAmount,
      debtAmount: sale.debtAmount,
      cashReceived: sale.cashReceived,
      customerDebtAfter: sale.customer?.debt ?? null,
      footer: 'Xaridingiz uchun rahmat!',
      width: 80,
    });
  }
}
