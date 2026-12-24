import { Inject, Injectable } from '@nestjs/common';
import { Role } from '../generated/prisma/client.js';
import { tashkentDayRange, toTashkentParts } from '../common/time.js';
import type { DashboardResponseDto } from './dto/index.js';
import {
  DASHBOARD_DATA_SOURCE,
  resolveDashboardStoreId,
  type DashboardDataSource,
  type DashboardRangeFilter,
  type DashboardSummaryData,
  type DashboardUserContext,
  type ProductUnit,
} from './dashboard.types.js';

function shiftDateString(dateStr: string, deltaDays: number): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + deltaDays));
  const yyyy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(dt.getUTCDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function getLast7Days(today: string): string[] {
  const days: string[] = [];
  for (let i = 6; i >= 0; i--) {
    days.push(shiftDateString(today, -i));
  }
  return days;
}

/**
 * T-61: Dashboard API (docs/api.md 4.11, docs/tz/jahongir-backend-4.md).
 *
 * - `today` — T-48 `summary` formulasi bilan bir xil (deliveryFee siz, returns ayrilgan).
 * - `last7Days` — Toshkent bo'yicha oxirgi 7 kun (savdosiz kunlar 0 bilan).
 * - `topProducts7d` — oxirgi 7 kunning top 5 tovari (`profit` faqat OWNER uchun).
 * - `pendingOrders` — NEW + CONFIRMED + READY.
 * - Barcha so'rovlar `Promise.all` bilan parallel bajariladi (< 500 ms).
 */
@Injectable()
export class DashboardService {
  constructor(@Inject(DASHBOARD_DATA_SOURCE) private readonly dataSource: DashboardDataSource) {}

  async getDashboard(
    user: DashboardUserContext,
    branchId?: number,
    now: Date = new Date(),
  ): Promise<DashboardResponseDto> {
    const storeId = resolveDashboardStoreId(user);
    const today = toTashkentParts(now).date;
    const days7 = getLast7Days(today);
    const fromDate = days7[0];

    const todayRange: DashboardRangeFilter = {
      storeId,
      fromUtc: tashkentDayRange(today).from,
      toUtc: tashkentDayRange(today).to,
      fromDate: today,
      toDate: today,
      branchId,
    };
    const sevenDayRange: DashboardRangeFilter = {
      storeId,
      fromUtc: tashkentDayRange(fromDate).from,
      toUtc: tashkentDayRange(today).to,
      fromDate,
      toDate: today,
      branchId,
    };

    const [
      sales7d,
      saleItems7d,
      returns7d,
      returnItems7d,
      todayPayments,
      todayExpenses,
      lowStockCount,
      customersDebt,
      suppliersDebt,
      pendingOrders,
      openShifts,
    ] = await Promise.all([
      this.dataSource.getSales(sevenDayRange),
      this.dataSource.getSaleItems(sevenDayRange),
      this.dataSource.getReturns(sevenDayRange),
      this.dataSource.getReturnItems(sevenDayRange),
      this.dataSource.getCustomerPayments(todayRange),
      this.dataSource.getActiveExpenses(todayRange),
      this.dataSource.getLowStockCount(storeId, branchId),
      this.dataSource.getCustomersDebt(storeId),
      this.dataSource.getSuppliersDebt(storeId),
      this.dataSource.getPendingOrdersCount(storeId, branchId),
      this.dataSource.getOpenShifts(storeId, branchId),
    ]);

    const isOwner = user.role === Role.OWNER;
    const todayStartMs = todayRange.fromUtc.getTime();
    const todayEndMs = todayRange.toUtc.getTime();
    const isToday = (d: Date): boolean => d.getTime() >= todayStartMs && d.getTime() < todayEndMs;

    const todaySales = sales7d.filter((s) => isToday(s.createdAt));
    const todaySaleItems = saleItems7d.filter((i) => isToday(i.createdAt));
    const todayReturns = returns7d.filter((r) => isToday(r.createdAt));
    const todayReturnItems = returnItems7d.filter((ri) => isToday(ri.createdAt));

    const salesCount = todaySales.length;
    const revenue = todaySales.reduce((sum, s) => sum + (s.total - s.deliveryFee), 0);
    const discounts = todaySales.reduce((sum, s) => sum + s.discountAmount, 0);
    const returnsTotal = todayReturns.reduce((sum, r) => sum + r.amount, 0);
    const net = revenue - returnsTotal;

    let grossProfit: number | null = null;
    if (isOwner) {
      const soldCost = todaySaleItems.reduce((sum, i) => sum + Math.round(i.costPrice * i.quantity), 0);
      const returnedCost = todayReturnItems.reduce((sum, ri) => sum + ri.costAmount, 0);
      grossProfit = net - (soldCost - returnedCost);
    }

    const todaySummary: DashboardSummaryData = {
      date: today,
      salesCount,
      revenue,
      avgCheck: salesCount > 0 ? Math.round(revenue / salesCount) : 0,
      discounts,
      byMethod: {
        cash: todaySales.reduce((sum, s) => sum + s.cashAmount, 0),
        card: todaySales.reduce((sum, s) => sum + s.cardAmount, 0),
        transfer: todaySales.reduce((sum, s) => sum + s.transferAmount, 0),
        debt: todaySales.reduce((sum, s) => sum + s.debtAmount, 0),
      },
      returns: returnsTotal,
      net,
      customerPayments: todayPayments.reduce((sum, p) => sum + p.amount, 0),
      expenses: todayExpenses.reduce((sum, e) => sum + e.amount, 0),
      grossProfit,
    };

    // last7Days — savdosiz kunlar nollar bilan
    const dayBuckets = new Map<string, { revenue: number; salesCount: number }>();
    for (const date of days7) {
      dayBuckets.set(date, { revenue: 0, salesCount: 0 });
    }
    for (const sale of sales7d) {
      const key = toTashkentParts(sale.createdAt).date;
      const bucket = dayBuckets.get(key);
      if (bucket) {
        bucket.revenue += sale.total - sale.deliveryFee;
        bucket.salesCount += 1;
      }
    }
    const last7Days = days7.map((date) => ({
      date,
      revenue: dayBuckets.get(date)!.revenue,
      salesCount: dayBuckets.get(date)!.salesCount,
    }));

    // topProducts7d — 5 ta tovar (qaytarishlar ayirilgan)
    const prodMap = new Map<
      number,
      { id: number; name: string; unit: ProductUnit; quantity: number; revenue: number; cost: number }
    >();
    for (const item of saleItems7d) {
      const entry = prodMap.get(item.productId) ?? {
        id: item.productId,
        name: item.productName,
        unit: item.unit,
        quantity: 0,
        revenue: 0,
        cost: 0,
      };
      entry.quantity += item.quantity;
      entry.revenue += item.amount;
      entry.cost += Math.round(item.costPrice * item.quantity);
      prodMap.set(item.productId, entry);
    }
    for (const retItem of returnItems7d) {
      const entry = prodMap.get(retItem.productId);
      if (!entry) continue;
      entry.quantity -= retItem.quantity;
      entry.revenue -= retItem.amount;
      entry.cost -= retItem.costAmount;
    }

    const topProducts7d = Array.from(prodMap.values())
      .map((entry) => ({
        product: { id: entry.id, name: entry.name, unit: entry.unit },
        quantity: Math.round(entry.quantity * 1000) / 1000,
        revenue: entry.revenue,
        profit: isOwner ? entry.revenue - entry.cost : null,
      }))
      .sort((a, b) => b.revenue - a.revenue || b.quantity - a.quantity)
      .slice(0, 5);

    return {
      today: todaySummary,
      last7Days,
      topProducts7d,
      lowStockCount,
      customersDebt,
      suppliersDebt,
      pendingOrders,
      openShifts: openShifts.map((sh) => ({
        cashier: sh.cashier,
        branch: sh.branch,
        openedAt: sh.openedAt.toISOString(),
      })),
    };
  }
}
