import { HttpStatus, Injectable } from '@nestjs/common';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import { paginate, type Paginated } from '../common/dto/pagination.dto.js';
import { AppException, ErrorCode } from '../common/errors.js';
import type { CloseShiftDto, ListShiftsQueryDto, OpenShiftDto, ShiftDto } from './dto/shift.dto.js';
import { calculateCashDifference, calculateExpectedCash } from './shift-cash.js';

/**
 * Smena moduli (T-15 kontrakt va stub).
 *
 * Eslatma: Shift jadvali (T-05) va TenantPrismaService / BranchAccessService (T-13)
 * main branch'ga qo'shilgach, bu metodlar haqiqiy baza va audit bilan ulanadi.
 */
@Injectable()
export class ShiftsService {
  /** Boshqa modullar uchun interfeys (arxitektura.md, 4.1). */
  async getOpenShift(_userId: number, _branchId: number): Promise<ShiftDto | null> {
    // Stub: T-05 (Shift jadvali) dan keyin bazadan status = 'OPEN' qidiriladi.
    return null;
  }

  /**
   * Ochiq smena talab qiluvchi amallar uchun interfeys (sales, customers, suppliers, expenses, orders).
   * Ochiq smena bo'lmasa 422 SHIFT_REQUIRED qaytaradi.
   */
  async requireOpenShift(user: CurrentUserPayload, branchId: number): Promise<ShiftDto> {
    const shift = await this.getOpenShift(user.id, branchId);
    if (!shift) {
      throw new AppException(
        ErrorCode.SHIFT_REQUIRED,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Bu amal uchun ochiq smena kerak',
      );
    }
    return shift;
  }

  async getCurrent(user: CurrentUserPayload, branchId?: number): Promise<ShiftDto | null> {
    return this.buildMockShift(user, branchId ?? 1, 100_000, 'OPEN');
  }

  async open(user: CurrentUserPayload, dto: OpenShiftDto): Promise<ShiftDto> {
    return this.buildMockShift(user, dto.branchId, dto.openingCash, 'OPEN');
  }

  async close(user: CurrentUserPayload, shiftId: number, dto: CloseShiftDto): Promise<ShiftDto> {
    const expectedCash = calculateExpectedCash({
      openingCash: 100_000,
      cashSales: 250_000,
      cashReturns: 20_000,
      cashCustomerPayments: 50_000,
      cashExpenses: 30_000,
      cashSupplierPayments: 40_000,
    });

    return {
      ...this.buildMockShift(user, 1, 100_000, 'CLOSED'),
      id: shiftId,
      closedAt: new Date().toISOString(),
      expectedCash,
      closingCash: dto.closingCash,
      difference: calculateCashDifference(dto.closingCash, expectedCash),
      note: dto.note ?? null,
    };
  }

  async list(user: CurrentUserPayload, query: ListShiftsQueryDto): Promise<Paginated<ShiftDto>> {
    const item = this.buildMockShift(user, query.branchId ?? 1, 100_000, query.status ?? 'OPEN');
    return paginate([item], 1, query);
  }

  private buildMockShift(
    user: CurrentUserPayload,
    branchId: number,
    openingCash: number,
    status: 'OPEN' | 'CLOSED',
  ): ShiftDto {
    return {
      id: 1,
      branch: { id: branchId, name: 'Asosiy filial' },
      cashier: { id: user.id, fullName: user.fullName },
      status,
      openedAt: new Date().toISOString(),
      openingCash,
      closedAt: null,
      expectedCash: null,
      closingCash: null,
      difference: null,
      note: null,
    };
  }
}
