import { describe, expect, it } from 'vitest';
import { buildShiftReport } from './shift-report-builder.js';

describe('shift-report-builder.ts', () => {
  it("smena hisobotidagi expectedCash yopishdagi formula bilan bir xil", () => {
    const report = buildShiftReport({
      shift: {
        id: 1,
        branch: { id: 1, name: 'Asosiy filial' },
        cashier: { id: 3, fullName: 'Aliyev Jasur' },
        status: 'OPEN',
        openedAt: '2027-01-21T04:00:00.000Z',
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

    expect(report.expectedCash).toBe(310_000);
    expect(report.shift.expectedCash).toBe(310_000);
  });
});
