import { describe, expect, it } from 'vitest';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';
import { OrderSaleService } from './order-sale.service.js';

describe('OrderSaleService (T-60 kontrakt)', () => {
  const service = new OrderSaleService();
  const cashier: CurrentUserPayload = {
    id: 3,
    fullName: 'Aliyev Jasur',
    username: 'cashier',
    role: Role.CASHIER,
    isActive: true,
    mustChangePassword: false,
  };

  it('buyurtmadagi narx va yetkazib berish narxini saqlab ONLINE sotuv qaytaradi', async () => {
    const result = await service.createFromOrder(
      null,
      {
        id: 15,
        branchId: 1,
        customerId: 10,
        deliveryFee: 15_000,
        items: [
          {
            productId: 41,
            productName: 'Coca-Cola 1,5 l',
            unit: 'PIECE',
            quantity: 2,
            unitPrice: 12_000,
            amount: 24_000,
          },
        ],
      },
      { cash: 20_000, card: 19_000, transfer: 0 },
      cashier,
    );

    expect(result.source).toBe('ONLINE');
    expect(result.subtotal).toBe(24_000);
    expect(result.deliveryFee).toBe(15_000);
    expect(result.total).toBe(39_000);
    expect(result.debtAmount).toBe(0);
    expect(result.items[0]?.unitPrice).toBe(12_000);
  });

  it("to'lovlar yig'indisi total'ga teng bo'lmasa 422 PAYMENT_MISMATCH", async () => {
    try {
      await service.createFromOrder(
        null,
        {
          id: 15,
          branchId: 1,
          customerId: null,
          deliveryFee: 10_000,
          items: [
            {
              productId: 41,
              productName: 'Non',
              unit: 'PIECE',
              quantity: 2,
              unitPrice: 5_000,
              amount: 10_000,
            },
          ],
        },
        { cash: 10_000, card: 0, transfer: 0 },
        cashier,
      );
      expect.unreachable('Xato tashlanishi kerak edi');
    } catch (error) {
      expect(error).toBeInstanceOf(AppException);
      const appError = error as AppException;
      expect(appError.getStatus()).toBe(422);
      expect(appError.code).toBe(ErrorCode.PAYMENT_MISMATCH);
    }
  });
});
