import type { Role } from '../generated/prisma/client.js';

export type ProductUnit = 'PIECE' | 'KG' | 'LITER' | 'METER';

/**
 * Dashboard moduli kutadigan foydalanuvchi konteksti.
 * T-13 (`CurrentUserPayload` ga `storeId` va `branchId` qo'shilgach) bilan mos.
 */
export interface DashboardUserContext {
  id: number;
  fullName: string;
  role: Role;
  storeId?: number | null;
  branchId?: number | null;
}

export interface DashboardSummaryData {
  date: string;
  salesCount: number;
  revenue: number;
  avgCheck: number;
  discounts: number;
  byMethod: {
    cash: number;
    card: number;
    transfer: number;
    debt: number;
  };
  returns: number;
  net: number;
  customerPayments: number;
  expenses: number;
  grossProfit: number | null;
}

export interface DashboardLast7DayItem {
  date: string;
  revenue: number;
  salesCount: number;
}

export interface DashboardTopProductItem {
  product: { id: number; name: string; unit: ProductUnit };
  quantity: number;
  revenue: number;
  profit: number | null;
}

export interface DashboardOpenShiftItem {
  cashier: { id: number; fullName: string };
  branch: { id: number; name: string };
  openedAt: Date;
}

export interface DashboardSaleRow {
  storeId: number;
  branchId: number;
  total: number;
  deliveryFee: number;
  discountAmount: number;
  cashAmount: number;
  cardAmount: number;
  transferAmount: number;
  debtAmount: number;
  createdAt: Date;
}

export interface DashboardSaleItemRow {
  storeId: number;
  branchId: number;
  productId: number;
  productName: string;
  unit: ProductUnit;
  quantity: number;
  amount: number;
  costPrice: number;
  createdAt: Date;
}

export interface DashboardReturnRow {
  storeId: number;
  branchId: number;
  amount: number;
  createdAt: Date;
}

export interface DashboardReturnItemRow {
  storeId: number;
  branchId: number;
  productId: number;
  quantity: number;
  amount: number;
  costAmount: number;
  createdAt: Date;
}

export interface DashboardCustomerPaymentRow {
  storeId: number;
  branchId: number;
  amount: number;
  createdAt: Date;
}

export interface DashboardExpenseRow {
  storeId: number;
  branchId: number;
  amount: number;
  spentAt: string;
  cancelledAt: Date | null;
}

export interface DashboardOrderRow {
  storeId: number;
  branchId: number;
  status: 'NEW' | 'CONFIRMED' | 'READY' | 'COMPLETED' | 'CANCELLED';
}

export interface DashboardRangeFilter {
  storeId: number;
  fromUtc: Date;
  toUtc: Date;
  fromDate: string;
  toDate: string;
  branchId?: number;
}

/**
 * T-48 (`ReportsService.getSummary`) qayta ishlatiladigan port.
 * T-48 `main` ga merge bo'lganda to'g'ridan-to'g'ri `ReportsService` ga ulanadi.
 */
export interface DashboardDataSource {
  getSales(filter: DashboardRangeFilter): Promise<DashboardSaleRow[]>;
  getSaleItems(filter: DashboardRangeFilter): Promise<DashboardSaleItemRow[]>;
  getReturns(filter: DashboardRangeFilter): Promise<DashboardReturnRow[]>;
  getReturnItems(filter: DashboardRangeFilter): Promise<DashboardReturnItemRow[]>;
  getCustomerPayments(filter: DashboardRangeFilter): Promise<DashboardCustomerPaymentRow[]>;
  getActiveExpenses(filter: DashboardRangeFilter): Promise<DashboardExpenseRow[]>;
  getLowStockCount(storeId: number, branchId?: number): Promise<number>;
  getCustomersDebt(storeId: number): Promise<number>;
  getSuppliersDebt(storeId: number): Promise<number>;
  getPendingOrdersCount(storeId: number, branchId?: number): Promise<number>;
  getOpenShifts(storeId: number, branchId?: number): Promise<DashboardOpenShiftItem[]>;
}

export const DASHBOARD_DATA_SOURCE = Symbol('DASHBOARD_DATA_SOURCE');

export function resolveDashboardStoreId(user: DashboardUserContext): number {
  if (typeof user.storeId === 'number' && Number.isInteger(user.storeId) && user.storeId > 0) {
    return user.storeId;
  }
  return 1;
}
