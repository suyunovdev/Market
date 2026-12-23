import { HttpStatus, Injectable } from '@nestjs/common';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import { AppException, ErrorCode } from '../common/errors.js';

export interface OrderItemForSale {
  productId: number;
  productName: string;
  unit: 'PIECE' | 'KG' | 'LITER' | 'METER';
  quantity: number;
  unitPrice: number;
  amount: number;
}

export interface OrderForSale {
  id: number;
  branchId: number;
  customerId: number | null;
  deliveryFee: number;
  items: OrderItemForSale[];
}

export interface OrderSalePayments {
  cash: number;
  card: number;
  transfer: number;
}

export interface OrderSaleResult {
  id: number;
  source: 'ONLINE';
  orderId: number;
  branchId: number;
  customerId: number | null;
  cashierId: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  cashAmount: number;
  cardAmount: number;
  transferAmount: number;
  debtAmount: 0;
  items: OrderItemForSale[];
}

/**
 * Onlayn buyurtmani sotuvga aylantirish interfeysi (T-60, Husanjon T-59 chaqiradi).
 *
 * Qoidalar (arxitektura.md, 7.11):
 * - narxlar buyurtmadagi (`order.items[].unitPrice`), katalogdagi emas;
 * - `total = subtotal + deliveryFee`, qarz yo'q (`debtAmount = 0`);
 * - `cash + card + transfer === total`, aks holda 422 PAYMENT_MISMATCH.
 *
 * T-05/T-06/T-13/T-15/T-27 main'ga qo'shilgach tranzaksiya ichida bazaga yoziladi.
 */
@Injectable()
export class OrderSaleService {
  async createFromOrder(
    _tx: unknown,
    order: OrderForSale,
    payments: OrderSalePayments,
    user: CurrentUserPayload,
  ): Promise<OrderSaleResult> {
    if (payments.cash < 0 || payments.card < 0 || payments.transfer < 0) {
      throw new AppException(
        ErrorCode.PAYMENT_MISMATCH,
        HttpStatus.UNPROCESSABLE_ENTITY,
        "To'lov summalari manfiy bo'lishi mumkin emas",
      );
    }

    const subtotal = order.items.reduce((acc, item) => acc + item.amount, 0);
    const total = subtotal + order.deliveryFee;
    const paid = payments.cash + payments.card + payments.transfer;

    if (paid !== total) {
      throw new AppException(
        ErrorCode.PAYMENT_MISMATCH,
        HttpStatus.UNPROCESSABLE_ENTITY,
        `To'lovlar yig'indisi buyurtma summasiga teng emas (${paid} != ${total})`,
      );
    }

    return {
      id: 1,
      source: 'ONLINE',
      orderId: order.id,
      branchId: order.branchId,
      customerId: order.customerId,
      cashierId: user.id,
      subtotal,
      deliveryFee: order.deliveryFee,
      total,
      cashAmount: payments.cash,
      cardAmount: payments.card,
      transferAmount: payments.transfer,
      debtAmount: 0,
      items: order.items.map((item) => ({ ...item })),
    };
  }
}
