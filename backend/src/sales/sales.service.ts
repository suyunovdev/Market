import { Injectable } from '@nestjs/common';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import type { CreateSaleDto, SaleDto } from './dto/sale.dto.js';
import { mergeSaleItems, validateDiscount, validatePayments } from './sale-rules.js';

export interface CreateSaleResult {
  sale: SaleDto;
  isDuplicate: boolean;
}

const DEFAULT_CASHIER_MAX_DISCOUNT_PERCENT = 5;

/**
 * Sotuv moduli (T-33 kontrakt va biznes qoida tekshiruvlari).
 *
 * Eslatma: T-05 (Sale, SaleItem), T-06 (money/quantity/counters/IdempotencyKey),
 * T-13 (TenantPrismaService, BranchAccessService), T-14 (CatalogService.getForSale),
 * T-15 (ShiftsService.requireOpenShift), T-27 (StockService.applyMany) va
 * T-28 (CustomersService.assertCanTakeDebt) main branch'ga qo'shilgach,
 * bu metod bitta tranzaksiyada haqiqiy bazaga yozadi va idempotentlikni saqlaydi.
 */
@Injectable()
export class SalesService {
  async create(
    user: CurrentUserPayload,
    _idempotencyKey: string,
    dto: CreateSaleDto,
  ): Promise<CreateSaleResult> {
    const mergedItems = mergeSaleItems(dto.items);
    const { cash, card, transfer, debt } = dto.payments;
    const discountAmount = dto.discountAmount ?? 0;
    const total = cash + card + transfer + debt;
    const subtotal = total + discountAmount;

    validateDiscount({
      role: user.role,
      subtotal,
      discountAmount,
      discountReason: dto.discountReason,
      cashierMaxDiscountPercent: DEFAULT_CASHIER_MAX_DISCOUNT_PERCENT,
    });

    validatePayments({
      total,
      cash,
      card,
      transfer,
      debt,
      cashReceived: dto.cashReceived,
      customerId: dto.customerId,
    });

    const sale: SaleDto = {
      id: 1,
      number: 128,
      source: 'POS',
      orderId: null,
      branch: { id: dto.branchId, name: 'Asosiy filial' },
      shiftId: 1,
      cashier: { id: user.id, fullName: user.fullName },
      customer: dto.customerId
        ? {
            id: dto.customerId,
            fullName: 'Namuna mijoz',
            phone: '+998901234567',
            debt,
            debtLimit: null,
          }
        : null,
      items: mergedItems.map((item, index) => ({
        id: index + 1,
        productId: item.productId,
        productName: `Tovar #${item.productId}`,
        unit: 'PIECE',
        quantity: item.quantity,
        unitPrice: 0,
        amount: 0,
        returnedQty: 0,
      })),
      subtotal,
      discountAmount,
      discountReason: discountAmount > 0 ? (dto.discountReason?.trim() ?? null) : null,
      deliveryFee: 0,
      total,
      cashAmount: cash,
      cardAmount: card,
      transferAmount: transfer,
      debtAmount: debt,
      cashReceived: dto.cashReceived ?? null,
      returnedAmount: 0,
      createdAt: new Date().toISOString(),
    };

    return { sale, isDuplicate: false };
  }
}
