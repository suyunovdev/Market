import { describe, expect, it, vi } from 'vitest';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';
import { ListShiftsQueryDto } from './dto/shift.dto.js';
import { ShiftsService } from './shifts.service.js';

describe('ShiftsService (kontrakt va stub)', () => {
  const service = new ShiftsService();
  const cashier: CurrentUserPayload = {
    id: 3,
    fullName: 'Aliyev Jasur',
    username: 'cashier',
    role: Role.CASHIER,
    isActive: true,
    mustChangePassword: false,
  };

  it('requireOpenShift ochiq smena bolmasa 422 SHIFT_REQUIRED tashlaydi', async () => {
    try {
      await service.requireOpenShift(cashier, 1);
      expect.unreachable('requireOpenShift xato tashlashi kerak edi');
    } catch (error) {
      expect(error).toBeInstanceOf(AppException);
      const appError = error as AppException;
      expect(appError.getStatus()).toBe(422);
      expect(appError.code).toBe(ErrorCode.SHIFT_REQUIRED);
    }
  });

  it('requireOpenShift ochiq smena bolsa uni qaytaradi', async () => {
    const openShift = await service.open(cashier, { branchId: 2, openingCash: 150_000 });
    vi.spyOn(service, 'getOpenShift').mockResolvedValueOnce(openShift);

    const result = await service.requireOpenShift(cashier, 2);
    expect(result).toEqual(openShift);
  });

  it('close kutilgan naqd va farqni qaytaradi', async () => {
    const closed = await service.close(cashier, 7, { closingCash: 305_000, note: 'Test' });
    expect(closed.id).toBe(7);
    expect(closed.status).toBe('CLOSED');
    expect(closed.expectedCash).toBe(310_000);
    expect(closed.closingCash).toBe(305_000);
    expect(closed.difference).toBe(-5_000);
    expect(closed.note).toBe('Test');
  });

  it('list sahifalangan javob qaytaradi', async () => {
    const query = Object.assign(new ListShiftsQueryDto(), { page: 1, pageSize: 20, branchId: 2 });
    const result = await service.list(cashier, query);
    expect(result.page).toBe(1);
    expect(result.pageSize).toBe(20);
    expect(result.total).toBe(1);
    expect(result.items[0]?.branch.id).toBe(2);
  });
});
