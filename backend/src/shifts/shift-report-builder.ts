import type {
  ShiftReportCustomerPaymentsDto,
  ShiftReportDto,
  ShiftReportReturnsDto,
  ShiftReportSalesDto,
  ShiftReportShiftDto,
} from './dto/shift-report.dto.js';

export interface BuildShiftReportInput {
  shift: ShiftReportShiftDto;
  sales: ShiftReportSalesDto;
  returns: ShiftReportReturnsDto;
  customerPayments: ShiftReportCustomerPaymentsDto;
  expensesCash: number;
  supplierPaymentsCash: number;
}

/**
 * Smena hisoboti (arxitektura.md, 7.5 va api.md, 3-bo'lim).
 * T-15 merge bo'lgach ichidagi expectedCash hisobi `calculateExpectedCash` bilan birlashtiriladi.
 */
export function buildShiftReport(input: BuildShiftReportInput): ShiftReportDto {
  const expectedCash =
    input.shift.openingCash +
    input.sales.cash -
    input.returns.cash +
    input.customerPayments.cash -
    input.expensesCash -
    input.supplierPaymentsCash;

  return {
    shift: {
      ...input.shift,
      expectedCash,
    },
    sales: input.sales,
    returns: input.returns,
    customerPayments: input.customerPayments,
    expensesCash: input.expensesCash,
    supplierPaymentsCash: input.supplierPaymentsCash,
    expectedCash,
  };
}
