import { Injectable } from '@nestjs/common';
import type {
  DashboardCustomerPaymentRow,
  DashboardDataSource,
  DashboardExpenseRow,
  DashboardOpenShiftItem,
  DashboardOrderRow,
  DashboardRangeFilter,
  DashboardReturnItemRow,
  DashboardReturnRow,
  DashboardSaleItemRow,
  DashboardSaleRow,
} from './dashboard.types.js';

export interface LowStockEntry {
  storeId: number;
  branchId: number;
  quantity: number;
  minStock: number;
}

export interface DebtEntry {
  storeId: number;
  debt: number;
}

export interface OpenShiftEntry extends DashboardOpenShiftItem {
  storeId: number;
  status: 'OPEN' | 'CLOSED';
}

const PENDING_STATUSES = new Set<DashboardOrderRow['status']>(['NEW', 'CONFIRMED', 'READY']);

/**
 * Kontrakt va testlar uchun xotiradagi do'kon-ajratilgan ma'lumotlar manbai.
 * T-05 (Prisma sxemasi) main'ga merge bo'lgach, `dashboard.sql.ts` orqali
 * ishlaydigan `PrismaDashboardDataSource` bilan almashtiriladi.
 */
@Injectable()
export class InMemoryDashboardDataSource implements DashboardDataSource {
  sales: DashboardSaleRow[] = [];
  saleItems: DashboardSaleItemRow[] = [];
  returns: DashboardReturnRow[] = [];
  returnItems: DashboardReturnItemRow[] = [];
  customerPayments: DashboardCustomerPaymentRow[] = [];
  expenses: DashboardExpenseRow[] = [];
  lowStock: LowStockEntry[] = [];
  customerDebts: DebtEntry[] = [];
  supplierDebts: DebtEntry[] = [];
  orders: DashboardOrderRow[] = [];
  shifts: OpenShiftEntry[] = [];

  private inRange(date: Date, filter: DashboardRangeFilter): boolean {
    const t = date.getTime();
    return t >= filter.fromUtc.getTime() && t < filter.toUtc.getTime();
  }

  private matchesBranch(branchId: number, filter: DashboardRangeFilter): boolean {
    return filter.branchId === undefined || branchId === filter.branchId;
  }

  async getSales(filter: DashboardRangeFilter): Promise<DashboardSaleRow[]> {
    return this.sales.filter(
      (s) =>
        s.storeId === filter.storeId &&
        this.matchesBranch(s.branchId, filter) &&
        this.inRange(s.createdAt, filter),
    );
  }

  async getSaleItems(filter: DashboardRangeFilter): Promise<DashboardSaleItemRow[]> {
    return this.saleItems.filter(
      (i) =>
        i.storeId === filter.storeId &&
        this.matchesBranch(i.branchId, filter) &&
        this.inRange(i.createdAt, filter),
    );
  }

  async getReturns(filter: DashboardRangeFilter): Promise<DashboardReturnRow[]> {
    return this.returns.filter(
      (r) =>
        r.storeId === filter.storeId &&
        this.matchesBranch(r.branchId, filter) &&
        this.inRange(r.createdAt, filter),
    );
  }

  async getReturnItems(filter: DashboardRangeFilter): Promise<DashboardReturnItemRow[]> {
    return this.returnItems.filter(
      (ri) =>
        ri.storeId === filter.storeId &&
        this.matchesBranch(ri.branchId, filter) &&
        this.inRange(ri.createdAt, filter),
    );
  }

  async getCustomerPayments(filter: DashboardRangeFilter): Promise<DashboardCustomerPaymentRow[]> {
    return this.customerPayments.filter(
      (p) =>
        p.storeId === filter.storeId &&
        this.matchesBranch(p.branchId, filter) &&
        this.inRange(p.createdAt, filter),
    );
  }

  async getActiveExpenses(filter: DashboardRangeFilter): Promise<DashboardExpenseRow[]> {
    return this.expenses.filter(
      (e) =>
        e.storeId === filter.storeId &&
        this.matchesBranch(e.branchId, filter) &&
        e.cancelledAt === null &&
        e.spentAt >= filter.fromDate &&
        e.spentAt <= filter.toDate,
    );
  }

  async getLowStockCount(storeId: number, branchId?: number): Promise<number> {
    return this.lowStock.filter(
      (s) =>
        s.storeId === storeId &&
        (branchId === undefined || s.branchId === branchId) &&
        s.quantity <= s.minStock,
    ).length;
  }

  async getCustomersDebt(storeId: number): Promise<number> {
    return this.customerDebts
      .filter((d) => d.storeId === storeId && d.debt > 0)
      .reduce((sum, d) => sum + d.debt, 0);
  }

  async getSuppliersDebt(storeId: number): Promise<number> {
    return this.supplierDebts
      .filter((d) => d.storeId === storeId && d.debt > 0)
      .reduce((sum, d) => sum + d.debt, 0);
  }

  async getPendingOrdersCount(storeId: number, branchId?: number): Promise<number> {
    return this.orders.filter(
      (o) =>
        o.storeId === storeId &&
        (branchId === undefined || o.branchId === branchId) &&
        PENDING_STATUSES.has(o.status),
    ).length;
  }

  async getOpenShifts(storeId: number, branchId?: number): Promise<DashboardOpenShiftItem[]> {
    return this.shifts
      .filter(
        (sh) =>
          sh.storeId === storeId &&
          sh.status === 'OPEN' &&
          (branchId === undefined || sh.branch.id === branchId),
      )
      .sort((a, b) => a.openedAt.getTime() - b.openedAt.getTime())
      .map(({ cashier, branch, openedAt }) => ({
        cashier: { ...cashier },
        branch: { ...branch },
        openedAt,
      }));
  }
}
