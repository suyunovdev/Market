import { Injectable } from '@nestjs/common';
import type {
  CustomerPaymentRow,
  DateRangeFilter,
  DebtorRecord,
  ExpenseRow,
  LowStockRecord,
  ReportDataSource,
  SaleItemRow,
  SaleReturnItemRow,
  SaleReturnRow,
  SaleRow,
  StockValueRecord,
} from './reports.types.js';

/**
 * Kontrakt va testlar uchun xotiradagi do'kon-ajratilgan ma'lumotlar manbai.
 * T-05 (Prisma sxemasi) main'ga merge bo'lgach, `reports.sql.ts` orqali
 * ishlaydigan `PrismaReportDataSource` bilan almashtiriladi.
 */
@Injectable()
export class InMemoryReportDataSource implements ReportDataSource {
  sales: SaleRow[] = [];
  saleItems: SaleItemRow[] = [];
  returns: SaleReturnRow[] = [];
  returnItems: SaleReturnItemRow[] = [];
  customerPayments: CustomerPaymentRow[] = [];
  expenses: ExpenseRow[] = [];
  lowStock: LowStockRecord[] = [];
  stockValues: StockValueRecord[] = [];
  debtors: DebtorRecord[] = [];

  private inRange(date: Date, filter: DateRangeFilter): boolean {
    const t = date.getTime();
    return t >= filter.fromUtc.getTime() && t < filter.toUtc.getTime();
  }

  private matchesBranch(branchId: number, filter: DateRangeFilter): boolean {
    return filter.branchId === undefined || branchId === filter.branchId;
  }

  async getSales(filter: DateRangeFilter): Promise<SaleRow[]> {
    return this.sales.filter(
      (s) =>
        s.storeId === filter.storeId &&
        this.matchesBranch(s.branchId, filter) &&
        this.inRange(s.createdAt, filter),
    );
  }

  async getSaleItems(filter: DateRangeFilter): Promise<SaleItemRow[]> {
    return this.saleItems.filter(
      (i) =>
        i.storeId === filter.storeId &&
        this.matchesBranch(i.branchId, filter) &&
        this.inRange(i.createdAt, filter),
    );
  }

  async getReturns(filter: DateRangeFilter): Promise<SaleReturnRow[]> {
    return this.returns.filter(
      (r) =>
        r.storeId === filter.storeId &&
        this.matchesBranch(r.branchId, filter) &&
        this.inRange(r.createdAt, filter),
    );
  }

  async getReturnItems(filter: DateRangeFilter): Promise<SaleReturnItemRow[]> {
    return this.returnItems.filter(
      (ri) =>
        ri.storeId === filter.storeId &&
        this.matchesBranch(ri.branchId, filter) &&
        this.inRange(ri.createdAt, filter),
    );
  }

  async getCustomerPayments(filter: DateRangeFilter): Promise<CustomerPaymentRow[]> {
    return this.customerPayments.filter(
      (p) =>
        p.storeId === filter.storeId &&
        this.matchesBranch(p.branchId, filter) &&
        this.inRange(p.createdAt, filter),
    );
  }

  async getActiveExpenses(filter: DateRangeFilter): Promise<ExpenseRow[]> {
    return this.expenses.filter(
      (e) =>
        e.storeId === filter.storeId &&
        this.matchesBranch(e.branchId, filter) &&
        e.cancelledAt === null &&
        e.spentAt >= filter.fromDate &&
        e.spentAt <= filter.toDate,
    );
  }

  async getLowStock(storeId: number, branchId?: number): Promise<LowStockRecord[]> {
    return this.lowStock.filter(
      (row) =>
        row.storeId === storeId &&
        (branchId === undefined || row.branch.id === branchId) &&
        row.quantity <= row.minStock,
    );
  }

  async getStockValues(storeId: number, branchId?: number): Promise<StockValueRecord[]> {
    return this.stockValues.filter(
      (row) =>
        row.storeId === storeId &&
        (branchId === undefined || row.branchId === branchId) &&
        row.quantity > 0,
    );
  }

  async getDebtors(storeId: number): Promise<DebtorRecord[]> {
    return this.debtors
      .filter((d) => d.storeId === storeId && d.debt > 0)
      .sort((a, b) => b.debt - a.debt || a.customer.fullName.localeCompare(b.customer.fullName));
  }
}
