import { describe, expect, it } from 'vitest';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';
import { SalesService } from './sales.service.js';

describe('SalesService (kontrakt)', () => {
  const service = new SalesService();
  const key = '550e8400-e29b-41d4-a716-446655440000';
  const cashier: CurrentUserPayload = {
    id: 3,
    fullName: 'Aliyev Jasur',
    username: 'cashier',
    role: Role.CASHIER,
    isActive: true,
    mustChangePassword: false,
  };

  it("aralash to'lovli sotuv shaklini qaytaradi", async () => {
    const result = await service.create(cashier, key, {
      branchId: 1,
      items: [
        { productId: 41, quantity: 1 },
        { productId: 41, quantity: 1 },
      ],
      payments: { cash: 50_000, card: 23_500, transfer: 0, debt: 0 },
      cashReceived: 50_000,
    });

    expect(result.isDuplicate).toBe(false);
    expect(result.sale.total).toBe(73_500);
    expect(result.sale.items).toHaveLength(1);
    expect(result.sale.items[0]?.quantity).toBe(2);
  });

  it('qarzga mijozsiz sotuvni 422 DEBT_REQUIRES_CUSTOMER bilan rad etadi', async () => {
    try {
      await service.create(cashier, key, {
        branchId: 1,
        items: [{ productId: 41, quantity: 1 }],
        payments: { cash: 0, card: 0, transfer: 0, debt: 20_000 },
      });
      expect.unreachable('Xato tashlanishi kerak edi');
    } catch (error) {
      expect(error).toBeInstanceOf(AppException);
      const appError = error as AppException;
      expect(appError.getStatus()).toBe(422);
      expect(appError.code).toBe(ErrorCode.DEBT_REQUIRES_CUSTOMER);
    }
  });
});
