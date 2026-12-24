/**
 * T-48: Hisobotlar API (docs/api.md 4.11, docs/tz/jahongir-backend-4.md).
 *
 * Formulalar:
 * - revenue      = Σ (Sale.total - Sale.deliveryFee)             // deliveryFee siz
 * - returns      = Σ SaleReturn.amount
 * - net          = revenue - returns
 * - byMethod     = { cash: Σ cashAmount, card: Σ cardAmount, transfer: Σ transferAmount, debt: Σ debtAmount }
 * - costOfGoods  = Σ round(SaleItem.costPrice × quantity) - Σ SaleReturnItem.costAmount
 * - grossProfit  = net - costOfGoods
 * - netProfit    = grossProfit - expenses                        // bekor qilinmagan
 */

import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Role } from '../generated/prisma/client.js';
import { AppException, ErrorCode } from '../common/errors.js';
import {
  DebtorRowDto,
  LowStockRowDto,
  ProfitReportDto,
  ReportSummaryDto,
  SalesDailyRowDto,
  StockValueByCategoryDto,
  StockValueDto,
  TopProductRowDto,
} from './dto/index.js';
import {
  buildDebtorsExcel,
  buildLowStockExcel,
  buildSalesDailyExcel,
  buildTopProductsExcel,
  type ExcelFileResult,
} from './reports.excel.js';
import {
  calcAvgCheck,
  calcSaleItemCost,
  enumerateDates,
  getTashkentToday,
  parseStrictDate,
  roundQuantity,
  tashkentDateRangeToUtc,
  toTashkentDate,
} from './reports.formulas.js';
import {
  REPORT_DATA_SOURCE,
  resolveReportStoreId,
  type DateRangeFilter,
  type ProductUnit,
  type ReportDataSource,
  type ReportUserContext,
  type TopProductsSort,
} from './reports.types.js';

@Injectable()
export class ReportsService {
  constructor(@Inject(REPORT_DATA_SOURCE) private readonly dataSource: ReportDataSource) {}

  /** Kunlik qisqa hisobot (T-61 Dashboard ham shu metodni qayta ishlatadi). */
  async getSummary(
    user: ReportUserContext,
    date?: string,
    branchId?: number,
  ): Promise<ReportSummaryDto> {
    const storeId = resolveReportStoreId(user);
    const targetDate = date ?? getTashkentToday();
    parseStrictDate(targetDate, 'date');
    const { fromUtc, toUtc } = tashkentDateRangeToUtc(targetDate, targetDate);

    const filter: DateRangeFilter = {
      storeId,
      fromUtc,
      toUtc,
      fromDate: targetDate,
      toDate: targetDate,
      branchId,
    };

    const [sales, saleItems, returns, returnItems, customerPayments, expenses] = await Promise.all([
      this.dataSource.getSales(filter),
      this.dataSource.getSaleItems(filter),
      this.dataSource.getReturns(filter),
      this.dataSource.getReturnItems(filter),
      this.dataSource.getCustomerPayments(filter),
      this.dataSource.getActiveExpenses(filter),
    ]);

    const salesCount = sales.length;
    const revenue = sales.reduce((sum, s) => sum + (s.total - s.deliveryFee), 0);
    const discounts = sales.reduce((sum, s) => sum + s.discountAmount, 0);
    const byMethod = {
      cash: sales.reduce((sum, s) => sum + s.cashAmount, 0),
      card: sales.reduce((sum, s) => sum + s.cardAmount, 0),
      transfer: sales.reduce((sum, s) => sum + s.transferAmount, 0),
      debt: sales.reduce((sum, s) => sum + s.debtAmount, 0),
    };
    const returnsTotal = returns.reduce((sum, r) => sum + r.amount, 0);
    const net = revenue - returnsTotal;
    const customerPaymentsTotal = customerPayments.reduce((sum, p) => sum + p.amount, 0);
    const expensesTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

    let grossProfit: number | null = null;
    if (user.role === Role.OWNER) {
      const soldCost = saleItems.reduce((sum, i) => sum + calcSaleItemCost(i.costPrice, i.quantity), 0);
      const returnedCost = returnItems.reduce((sum, ri) => sum + ri.costAmount, 0);
      const costOfGoods = soldCost - returnedCost;
      grossProfit = net - costOfGoods;
    }

    return {
      date: targetDate,
      salesCount,
      revenue,
      avgCheck: calcAvgCheck(revenue, salesCount),
      discounts,
      byMethod,
      returns: returnsTotal,
      net,
      customerPayments: customerPaymentsTotal,
      expenses: expensesTotal,
      grossProfit,
    };
  }

  /** Davrdagi har bir kun bo'yicha savdo (savdosiz kunlar nollar bilan). */
  async getSalesDaily(
    user: ReportUserContext,
    from: string,
    to: string,
    branchId?: number,
  ): Promise<SalesDailyRowDto[]> {
    const storeId = resolveReportStoreId(user);
    const days = enumerateDates(from, to);
    const { fromUtc, toUtc } = tashkentDateRangeToUtc(from, to);

    const filter: DateRangeFilter = {
      storeId,
      fromUtc,
      toUtc,
      fromDate: from,
      toDate: to,
      branchId,
    };

    const [sales, returns] = await Promise.all([
      this.dataSource.getSales(filter),
      this.dataSource.getReturns(filter),
    ]);

    const buckets = new Map<string, SalesDailyRowDto>();
    for (const date of days) {
      buckets.set(date, {
        date,
        salesCount: 0,
        revenue: 0,
        returns: 0,
        net: 0,
        cash: 0,
        card: 0,
        transfer: 0,
        debt: 0,
      });
    }

    for (const sale of sales) {
      const key = toTashkentDate(sale.createdAt);
      const bucket = buckets.get(key);
      if (!bucket) continue;
      bucket.salesCount += 1;
      bucket.revenue += sale.total - sale.deliveryFee;
      bucket.cash += sale.cashAmount;
      bucket.card += sale.cardAmount;
      bucket.transfer += sale.transferAmount;
      bucket.debt += sale.debtAmount;
    }

    for (const ret of returns) {
      const key = toTashkentDate(ret.createdAt);
      const bucket = buckets.get(key);
      if (!bucket) continue;
      bucket.returns += ret.amount;
    }

    return days.map((date) => {
      const row = buckets.get(date)!;
      row.net = row.revenue - row.returns;
      return row;
    });
  }

  async exportSalesDailyExcel(
    user: ReportUserContext,
    from: string,
    to: string,
    branchId?: number,
  ): Promise<ExcelFileResult> {
    const rows = await this.getSalesDaily(user, from, to, branchId);
    return buildSalesDailyExcel(rows, from, to);
  }

  /** Top tovarlar (`profit` — faqat OWNER uchun, MANAGER uchun `null`). */
  async getTopProducts(
    user: ReportUserContext,
    from: string,
    to: string,
    options: { branchId?: number; limit?: number; sort?: TopProductsSort } = {},
  ): Promise<TopProductRowDto[]> {
    const storeId = resolveReportStoreId(user);
    const { fromUtc, toUtc } = tashkentDateRangeToUtc(from, to);
    const limit = options.limit ?? 20;
    const sort: TopProductsSort = options.sort ?? 'revenue';
    const isOwner = user.role === Role.OWNER;

    const filter: DateRangeFilter = {
      storeId,
      fromUtc,
      toUtc,
      fromDate: from,
      toDate: to,
      branchId: options.branchId,
    };

    const [saleItems, returnItems] = await Promise.all([
      this.dataSource.getSaleItems(filter),
      this.dataSource.getReturnItems(filter),
    ]);

    const agg = new Map<
      number,
      { id: number; name: string; unit: ProductUnit; quantity: number; revenue: number; cost: number }
    >();

    for (const item of saleItems) {
      const existing = agg.get(item.productId) ?? {
        id: item.productId,
        name: item.productName,
        unit: item.unit,
        quantity: 0,
        revenue: 0,
        cost: 0,
      };
      existing.quantity += item.quantity;
      existing.revenue += item.amount;
      existing.cost += calcSaleItemCost(item.costPrice, item.quantity);
      agg.set(item.productId, existing);
    }

    for (const retItem of returnItems) {
      const existing = agg.get(retItem.productId);
      if (!existing) continue;
      existing.quantity -= retItem.quantity;
      existing.revenue -= retItem.amount;
      existing.cost -= retItem.costAmount;
    }

    const rows = Array.from(agg.values()).map((entry) => ({
      product: { id: entry.id, name: entry.name, unit: entry.unit },
      quantity: roundQuantity(entry.quantity),
      revenue: entry.revenue,
      profit: isOwner ? entry.revenue - entry.cost : null,
    }));

    rows.sort((a, b) => {
      if (sort === 'quantity') {
        return b.quantity - a.quantity || b.revenue - a.revenue;
      }
      return b.revenue - a.revenue || b.quantity - a.quantity;
    });

    return rows.slice(0, limit);
  }

  async exportTopProductsExcel(
    user: ReportUserContext,
    from: string,
    to: string,
    options: { branchId?: number; limit?: number; sort?: TopProductsSort } = {},
  ): Promise<ExcelFileResult> {
    const rows = await this.getTopProducts(user, from, to, options);
    return buildTopProductsExcel(rows, from, to, user.role === Role.OWNER);
  }

  /** Foyda hisoboti — faqat OWNER. */
  async getProfit(
    user: ReportUserContext,
    from: string,
    to: string,
    branchId?: number,
  ): Promise<ProfitReportDto> {
    this.assertOwnerOnly(user, 'Foyda hisoboti faqat do\'kon egasiga ko\'rinadi');

    const storeId = resolveReportStoreId(user);
    const days = enumerateDates(from, to);
    const { fromUtc, toUtc } = tashkentDateRangeToUtc(from, to);

    const filter: DateRangeFilter = {
      storeId,
      fromUtc,
      toUtc,
      fromDate: from,
      toDate: to,
      branchId,
    };

    const [sales, saleItems, returns, returnItems, expenses] = await Promise.all([
      this.dataSource.getSales(filter),
      this.dataSource.getSaleItems(filter),
      this.dataSource.getReturns(filter),
      this.dataSource.getReturnItems(filter),
      this.dataSource.getActiveExpenses(filter),
    ]);

    const dayMap = new Map<string, { revenue: number; costOfGoods: number }>();
    for (const date of days) {
      dayMap.set(date, { revenue: 0, costOfGoods: 0 });
    }

    for (const sale of sales) {
      const d = dayMap.get(toTashkentDate(sale.createdAt));
      if (d) d.revenue += sale.total - sale.deliveryFee;
    }
    for (const ret of returns) {
      const d = dayMap.get(toTashkentDate(ret.createdAt));
      if (d) d.revenue -= ret.amount;
    }
    for (const item of saleItems) {
      const d = dayMap.get(toTashkentDate(item.createdAt));
      if (d) d.costOfGoods += calcSaleItemCost(item.costPrice, item.quantity);
    }
    for (const retItem of returnItems) {
      const d = dayMap.get(toTashkentDate(retItem.createdAt));
      if (d) d.costOfGoods -= retItem.costAmount;
    }

    const byDay = days.map((date) => {
      const entry = dayMap.get(date)!;
      return {
        date,
        revenue: entry.revenue,
        costOfGoods: entry.costOfGoods,
        grossProfit: entry.revenue - entry.costOfGoods,
      };
    });

    const revenue = byDay.reduce((sum, d) => sum + d.revenue, 0);
    const costOfGoods = byDay.reduce((sum, d) => sum + d.costOfGoods, 0);
    const grossProfit = revenue - costOfGoods;
    const expensesTotal = expenses.reduce((sum, e) => sum + e.amount, 0);
    const netProfit = grossProfit - expensesTotal;

    return {
      revenue,
      costOfGoods,
      grossProfit,
      expenses: expensesTotal,
      netProfit,
      byDay,
    };
  }

  /** Kam qolgan tovarlar (`quantity <= minStock`). */
  async getLowStock(user: ReportUserContext, branchId?: number): Promise<LowStockRowDto[]> {
    const storeId = resolveReportStoreId(user);
    const rows = await this.dataSource.getLowStock(storeId, branchId);
    return rows
      .map(({ product, branch, quantity, minStock }) => ({
        product: { ...product },
        branch: { ...branch },
        quantity: roundQuantity(quantity),
        minStock: roundQuantity(minStock),
      }))
      .sort(
        (a, b) =>
          a.quantity - a.minStock - (b.quantity - b.minStock) ||
          a.product.name.localeCompare(b.product.name),
      );
  }

  async exportLowStockExcel(user: ReportUserContext, branchId?: number): Promise<ExcelFileResult> {
    const rows = await this.getLowStock(user, branchId);
    return buildLowStockExcel(rows, getTashkentToday());
  }

  /** Ombor qoldig'i qiymati — faqat OWNER. */
  async getStockValue(user: ReportUserContext, branchId?: number): Promise<StockValueDto> {
    this.assertOwnerOnly(user, 'Tovar qiymati hisoboti faqat do\'kon egasiga ko\'rinadi');

    const storeId = resolveReportStoreId(user);
    const records = await this.dataSource.getStockValues(storeId, branchId);

    let totalCost = 0;
    let totalRetail = 0;
    const byCatMap = new Map<string, StockValueByCategoryDto>();

    for (const row of records) {
      const cost = Math.round(row.quantity * row.costPrice);
      const retail = Math.round(row.quantity * row.salePrice);
      totalCost += cost;
      totalRetail += retail;

      const key = row.category ? String(row.category.id) : 'null';
      const entry = byCatMap.get(key) ?? {
        category: row.category ? { ...row.category } : null,
        cost: 0,
        retail: 0,
      };
      entry.cost += cost;
      entry.retail += retail;
      byCatMap.set(key, entry);
    }

    const byCategory = Array.from(byCatMap.values()).sort((a, b) => b.cost - a.cost);
    return { totalCost, totalRetail, byCategory };
  }

  /** Qarzdor mijozlar (qarzi kattasi birinchi). */
  async getDebtors(user: ReportUserContext): Promise<DebtorRowDto[]> {
    const storeId = resolveReportStoreId(user);
    const rows = await this.dataSource.getDebtors(storeId);
    return rows.map((row) => ({
      customer: {
        id: row.customer.id,
        fullName: row.customer.fullName,
        phone: row.customer.phone,
        debt: row.debt,
        debtLimit: row.customer.debtLimit,
      },
      debt: row.debt,
      lastDebtAt: row.lastDebtAt ? row.lastDebtAt.toISOString() : null,
      lastPaymentAt: row.lastPaymentAt ? row.lastPaymentAt.toISOString() : null,
    }));
  }

  async exportDebtorsExcel(user: ReportUserContext): Promise<ExcelFileResult> {
    const rows = await this.getDebtors(user);
    return buildDebtorsExcel(rows, getTashkentToday());
  }

  private assertOwnerOnly(user: ReportUserContext, message: string): void {
    if (user.role !== Role.OWNER) {
      throw new AppException(ErrorCode.FORBIDDEN, HttpStatus.FORBIDDEN, message);
    }
  }
}
