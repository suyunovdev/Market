import type { Role } from '../generated/prisma/client.js';

export type ReportFormat = 'json' | 'xlsx';
export type TopProductsSort = 'revenue' | 'quantity';
export type ProductUnit = 'PIECE' | 'KG' | 'LITER' | 'METER';

/**
 * Hisobotlar moduli kutadigan foydalanuvchi konteksti.
 * T-13 (`CurrentUserPayload` ga `storeId` va `branchId` qo'shilgach) bilan mos.
 */
export interface ReportUserContext {
  id: number;
  fullName: string;
  role: Role;
  storeId?: number | null;
  branchId?: number | null;
}

export interface SaleRow {
  id: number;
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

export interface SaleItemRow {
  saleId: number;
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

export interface SaleReturnRow {
  id: number;
  storeId: number;
  branchId: number;
  amount: number;
  createdAt: Date;
}

export interface SaleReturnItemRow {
  returnId: number;
  storeId: number;
  branchId: number;
  productId: number;
  quantity: number;
  amount: number;
  costAmount: number;
  createdAt: Date;
}

export interface CustomerPaymentRow {
  id: number;
  storeId: number;
  branchId: number;
  amount: number;
  createdAt: Date;
}

export interface ExpenseRow {
  id: number;
  storeId: number;
  branchId: number;
  amount: number;
  /** Toshkent kuni: YYYY-MM-DD */
  spentAt: string;
  cancelledAt: Date | null;
}

export interface LowStockRecord {
  storeId: number;
  product: { id: number; name: string; unit: ProductUnit };
  branch: { id: number; name: string };
  quantity: number;
  minStock: number;
}

export interface StockValueRecord {
  storeId: number;
  branchId: number;
  category: { id: number; name: string } | null;
  quantity: number;
  costPrice: number;
  salePrice: number;
}

export interface DebtorRecord {
  storeId: number;
  customer: {
    id: number;
    fullName: string;
    phone: string;
    debtLimit: number | null;
  };
  debt: number;
  lastDebtAt: Date | null;
  lastPaymentAt: Date | null;
}

export interface DateRangeFilter {
  storeId: number;
  fromUtc: Date;
  toUtc: Date;
  fromDate: string;
  toDate: string;
  branchId?: number;
}

/**
 * Hisobot ma'lumotlar manbai interfeysi.
 * T-05 (Prisma sxemasi) main'ga merge bo'lgach, `reports.sql.ts` so'rovlari
 * bilan ishlaydigan `PrismaReportDataSource` ulanadi.
 */
export interface ReportDataSource {
  getSales(filter: DateRangeFilter): Promise<SaleRow[]>;
  getSaleItems(filter: DateRangeFilter): Promise<SaleItemRow[]>;
  getReturns(filter: DateRangeFilter): Promise<SaleReturnRow[]>;
  getReturnItems(filter: DateRangeFilter): Promise<SaleReturnItemRow[]>;
  getCustomerPayments(filter: DateRangeFilter): Promise<CustomerPaymentRow[]>;
  getActiveExpenses(filter: DateRangeFilter): Promise<ExpenseRow[]>;
  getLowStock(storeId: number, branchId?: number): Promise<LowStockRecord[]>;
  getStockValues(storeId: number, branchId?: number): Promise<StockValueRecord[]>;
  getDebtors(storeId: number): Promise<DebtorRecord[]>;
}

export const REPORT_DATA_SOURCE = Symbol('REPORT_DATA_SOURCE');

export function resolveReportStoreId(user: ReportUserContext): number {
  if (typeof user.storeId === 'number' && Number.isInteger(user.storeId) && user.storeId > 0) {
    return user.storeId;
  }
  return 1;
}
