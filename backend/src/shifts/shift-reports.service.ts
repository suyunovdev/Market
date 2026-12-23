import { Injectable } from '@nestjs/common';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import type { ShiftReportDto } from './dto/shift-report.dto.js';
import { buildShiftReport } from './shift-report-builder.js';

/**
 * Smena hisoboti moduli (T-60 kontrakt).
 * T-05 (Shift, Sale, SaleReturn, CustomerPayment, Expense, SupplierPayment) va
 * T-13 (TenantPrismaService) main'ga qo'shilgach bazadan yig'iladi.
 */
@Injectable()
export class ShiftReportsService {
  async getReport(user: CurrentUserPayload, shiftId: number): Promise<ShiftReportDto> {
    return buildShiftReport({
      shift: {
        id: shiftId,
        branch: { id: 1, name: 'Asosiy filial' },
        cashier: { id: user.id, fullName: user.fullName },
        status: 'OPEN',
        openedAt: new Date().toISOString(),
        openingCash: 100_000,
        closedAt: null,
        expectedCash: null,
        closingCash: null,
        difference: null,
        note: null,
      },
      sales: {
        count: 5,
        total: 400_000,
        cash: 250_000,
        card: 100_000,
        transfer: 20_000,
        debt: 30_000,
        discounts: 5_000,
      },
      returns: { count: 1, cash: 20_000, card: 0, transfer: 0, debt: 0 },
      customerPayments: { cash: 50_000, card: 0, transfer: 0 },
      expensesCash: 30_000,
      supplierPaymentsCash: 40_000,
    });
  }
}
