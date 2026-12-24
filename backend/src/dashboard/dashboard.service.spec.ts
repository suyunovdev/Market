import { describe, it, expect, beforeEach } from 'vitest';
import { Role } from '../generated/prisma/client.js';
import { DASHBOARD_SQL_BUILDERS } from './dashboard.sql.js';
import { DashboardService } from './dashboard.service.js';
import { InMemoryDashboardDataSource } from './dashboard.store.js';
import type { DashboardUserContext } from './dashboard.types.js';

describe('DashboardService (T-61)', () => {
  let dataSource: InMemoryDashboardDataSource;
  let service: DashboardService;

  const ownerA: DashboardUserContext = { id: 1, fullName: 'Ega A', role: Role.OWNER, storeId: 1 };
  const managerA: DashboardUserContext = { id: 2, fullName: 'Menejer A', role: Role.MANAGER, storeId: 1 };
  // Toshkent: 2027-01-23 12:00
  const fixedNow = new Date('2027-01-23T07:00:00.000Z');

  beforeEach(() => {
    dataSource = new InMemoryDashboardDataSource();
    service = new DashboardService(dataSource);

    dataSource.sales = [
      // Bugun (2027-01-23)
      {
        storeId: 1,
        branchId: 1,
        total: 115000,
        deliveryFee: 15000, // revenue = 100000
        discountAmount: 5000,
        cashAmount: 75000,
        cardAmount: 40000,
        transferAmount: 0,
        debtAmount: 0,
        createdAt: new Date('2027-01-23T05:00:00.000Z'),
      },
      // 3 kun oldin (2027-01-20)
      {
        storeId: 1,
        branchId: 1,
        total: 200000,
        deliveryFee: 0,
        discountAmount: 0,
        cashAmount: 200000,
        cardAmount: 0,
        transferAmount: 0,
        debtAmount: 0,
        createdAt: new Date('2027-01-20T06:00:00.000Z'),
      },
      // Boshqa do'kon (storeId=2) — kirmasligi kerak
      {
        storeId: 2,
        branchId: 1,
        total: 999999,
        deliveryFee: 0,
        discountAmount: 0,
        cashAmount: 999999,
        cardAmount: 0,
        transferAmount: 0,
        debtAmount: 0,
        createdAt: new Date('2027-01-23T05:00:00.000Z'),
      },
    ];

    dataSource.saleItems = [1, 2, 3, 4, 5, 6].map((idx) => ({
      storeId: 1,
      branchId: 1,
      productId: idx,
      productName: `Tovar ${idx}`,
      unit: 'PIECE' as const,
      quantity: idx,
      amount: idx * 20000,
      costPrice: 10000,
      createdAt: new Date('2027-01-23T05:00:00.000Z'),
    }));

    dataSource.returns = [
      { storeId: 1, branchId: 1, amount: 10000, createdAt: new Date('2027-01-23T06:00:00.000Z') },
    ];
    dataSource.returnItems = [
      {
        storeId: 1,
        branchId: 1,
        productId: 6,
        quantity: 1,
        amount: 10000,
        costAmount: 10000,
        createdAt: new Date('2027-01-23T06:00:00.000Z'),
      },
    ];

    dataSource.customerPayments = [
      { storeId: 1, branchId: 1, amount: 30000, createdAt: new Date('2027-01-23T06:30:00.000Z') },
    ];
    dataSource.expenses = [
      { storeId: 1, branchId: 1, amount: 25000, spentAt: '2027-01-23', cancelledAt: null },
      { storeId: 1, branchId: 1, amount: 90000, spentAt: '2027-01-23', cancelledAt: new Date() },
    ];
    dataSource.lowStock = [
      { storeId: 1, branchId: 1, quantity: 1, minStock: 5 },
      { storeId: 1, branchId: 2, quantity: 2, minStock: 5 },
      { storeId: 1, branchId: 1, quantity: 20, minStock: 5 },
      { storeId: 2, branchId: 1, quantity: 0, minStock: 5 },
    ];
    dataSource.customerDebts = [
      { storeId: 1, debt: 500000 },
      { storeId: 1, debt: 250000 },
      { storeId: 2, debt: 999999 },
    ];
    dataSource.supplierDebts = [
      { storeId: 1, debt: 400000 },
      { storeId: 2, debt: 888888 },
    ];
    dataSource.orders = [
      { storeId: 1, branchId: 1, status: 'NEW' },
      { storeId: 1, branchId: 1, status: 'CONFIRMED' },
      { storeId: 1, branchId: 2, status: 'READY' },
      { storeId: 1, branchId: 1, status: 'COMPLETED' },
      { storeId: 1, branchId: 1, status: 'CANCELLED' },
      { storeId: 2, branchId: 1, status: 'NEW' },
    ];
    dataSource.shifts = [
      {
        storeId: 1,
        status: 'OPEN',
        cashier: { id: 3, fullName: 'Kassir 1' },
        branch: { id: 1, name: 'Asosiy filial' },
        openedAt: new Date('2027-01-23T04:00:00.000Z'),
      },
      {
        storeId: 1,
        status: 'CLOSED',
        cashier: { id: 4, fullName: 'Kassir 2' },
        branch: { id: 1, name: 'Asosiy filial' },
        openedAt: new Date('2027-01-22T04:00:00.000Z'),
      },
    ];
  });

  it('dashboard raqamlari hisobot formulalari bilan mos va parallel 500 ms dan tez qaytadi', async () => {
    const start = performance.now();
    const res = await service.getDashboard(ownerA, undefined, fixedNow);
    const elapsedMs = performance.now() - start;

    expect(elapsedMs).toBeLessThan(500);
    expect(res.today.date).toBe('2027-01-23');
    expect(res.today.salesCount).toBe(1);
    expect(res.today.revenue).toBe(100000);
    expect(res.today.returns).toBe(10000);
    expect(res.today.net).toBe(90000);
    expect(res.today.customerPayments).toBe(30000);
    expect(res.today.expenses).toBe(25000);
    // soldCost = (1+2+3+4+5+6)*10000 = 210000, returnedCost = 10000 -> cost = 200000
    expect(res.today.grossProfit).toBe(90000 - 200000);

    expect(res.last7Days).toHaveLength(7);
    expect(res.last7Days[0].date).toBe('2027-01-17');
    expect(res.last7Days[6]).toEqual({ date: '2027-01-23', revenue: 100000, salesCount: 1 });
    expect(res.last7Days[3]).toEqual({ date: '2027-01-20', revenue: 200000, salesCount: 1 });
    expect(res.last7Days[1]).toEqual({ date: '2027-01-18', revenue: 0, salesCount: 0 });

    expect(res.topProducts7d).toHaveLength(5);
    expect(res.topProducts7d[0].product.id).toBe(6);
    expect(res.topProducts7d[0].quantity).toBe(5); // 6 - 1 qaytarilgan
    expect(res.topProducts7d[0].revenue).toBe(110000); // 120000 - 10000

    expect(res.lowStockCount).toBe(2);
    expect(res.customersDebt).toBe(750000);
    expect(res.suppliersDebt).toBe(400000);
    expect(res.pendingOrders).toBe(3);
    expect(res.openShifts).toHaveLength(1);
    expect(res.openShifts[0].cashier.fullName).toBe('Kassir 1');
  });

  it('MANAGER uchun grossProfit va topProducts7d.profit null bo\'ladi, branchId filtrlaydi', async () => {
    const res = await service.getDashboard(managerA, 1, fixedNow);
    expect(res.today.grossProfit).toBeNull();
    expect(res.topProducts7d.every((p) => p.profit === null)).toBe(true);
    expect(res.lowStockCount).toBe(1);
    expect(res.pendingOrders).toBe(2);
  });

  it('barcha SQL generatorlarida "storeId" = $1 filtri bor', () => {
    const queries = [
      DASHBOARD_SQL_BUILDERS.buildLowStockCountSql(1),
      DASHBOARD_SQL_BUILDERS.buildCustomersDebtTotalSql(1),
      DASHBOARD_SQL_BUILDERS.buildSuppliersDebtTotalSql(1),
      DASHBOARD_SQL_BUILDERS.buildPendingOrdersCountSql(1),
      DASHBOARD_SQL_BUILDERS.buildOpenShiftsSql(1),
    ];

    for (const q of queries) {
      expect(q.text).toContain('"storeId" = $1');
      expect(q.values[0]).toBe(1);
    }
  });
});
