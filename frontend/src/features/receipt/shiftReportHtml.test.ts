import { describe, expect, it } from 'vitest';
import { buildShiftReportHtml, type ShiftReport } from './shiftReportHtml';

const sampleReport: ShiftReport = {
  shift: {
    id: 7,
    branch: { id: 1, name: 'Asosiy filial' },
    cashier: { id: 3, fullName: 'Niginaxon' },
    status: 'OPEN',
    openedAt: '2026-12-24T04:00:00.000Z',
    openingCash: 100_000,
    closedAt: null,
    expectedCash: 310_000,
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
  expectedCash: 310_000,
};

describe('smena X-hisoboti HTML (T-64)', () => {
  it('80 mm va 58 mm o\'lchamini va kutilgan naqdni to\'g\'ri chiqaradi', () => {
    const html80 = buildShiftReportHtml(sampleReport, 80);
    expect(html80).toContain('@page { size: 80mm auto; margin: 0; }');
    expect(html80).toContain('SMENA HISOBOTI (X)');
    expect(html80).toContain('310 000 so');

    const html58 = buildShiftReportHtml(sampleReport, 58);
    expect(html58).toContain('@page { size: 58mm auto; margin: 0; }');
  });

  it('XSS uchun maxsus HTML belgilarini xavfsiz qiladi', () => {
    const html = buildShiftReportHtml({
      ...sampleReport,
      shift: { ...sampleReport.shift, cashier: { id: 3, fullName: '<script>x</script>' } },
    });
    expect(html).not.toContain('<script>x</script>');
    expect(html).toContain('&lt;script&gt;x&lt;/script&gt;');
  });
});
