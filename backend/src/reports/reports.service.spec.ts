import { describe, it, expect, beforeEach } from 'vitest';
import ExcelJS from 'exceljs';
import { Role } from '../generated/prisma/client.js';
import { ErrorCode } from '../common/errors.js';
import { MONEY_NUM_FMT } from './reports.excel.js';
import { REPORT_SQL_BUILDERS } from './reports.sql.js';
import { ReportsService } from './reports.service.js';
import { InMemoryReportDataSource } from './reports.store.js';
import type { ReportUserContext } from './reports.types.js';

describe('ReportsService (T-48)', () => {
  let dataSource: InMemoryReportDataSource;
  let service: ReportsService;

  const ownerA: ReportUserContext = { id: 1, fullName: 'Ega A', role: Role.OWNER, storeId: 1 };
  const managerA: ReportUserContext = { id: 2, fullName: 'Menejer A', role: Role.MANAGER, storeId: 1 };
  const ownerB: ReportUserContext = { id: 10, fullName: 'Ega B', role: Role.OWNER, storeId: 2 };

  beforeEach(() => {
    dataSource = new InMemoryReportDataSource();
    service = new ReportsService(dataSource);

    // 2027-01-10 Toshkent 23:50 = 2027-01-10T18:50:00.000Z
    // 2027-01-11 Toshkent 00:10 = 2027-01-10T19:10:00.000Z
    dataSource.sales = [
      {
        id: 1,
        storeId: 1,
        branchId: 1,
        // deliveryFee (15000) revenue ga kirmaydi -> 100000
        total: 115000,
        deliveryFee: 15000,
        discountAmount: 10000,
        cashAmount: 65000,
        cardAmount: 30000,
        transferAmount: 0,
        debtAmount: 20000,
        createdAt: new Date('2027-01-10T18:50:00.000Z'), // Toshkent: 2027-01-10 23:50
      },
      {
        id: 2,
        storeId: 1,
        branchId: 1,
        total: 50000,
        deliveryFee: 0,
        discountAmount: 0,
        cashAmount: 20000,
        cardAmount: 0,
        transferAmount: 30000,
        debtAmount: 0,
        createdAt: new Date('2027-01-10T19:10:00.000Z'), // Toshkent: 2027-01-11 00:10
      },
      // Boshqa do'kon (storeId=2) — hech qachon A do'kon hisobotiga kirmasligi kerak
      {
        id: 99,
        storeId: 2,
        branchId: 1,
        total: 999999,
        deliveryFee: 0,
        discountAmount: 0,
        cashAmount: 999999,
        cardAmount: 0,
        transferAmount: 0,
        debtAmount: 0,
        createdAt: new Date('2027-01-10T10:00:00.000Z'),
      },
    ];

    dataSource.saleItems = [
      {
        saleId: 1,
        storeId: 1,
        branchId: 1,
        productId: 101,
        productName: 'Coca-Cola 1,5 l',
        unit: 'PIECE',
        quantity: 5,
        amount: 100000,
        costPrice: 12000, // cost = 60000
        createdAt: new Date('2027-01-10T18:50:00.000Z'),
      },
      {
        saleId: 2,
        storeId: 1,
        branchId: 1,
        productId: 102,
        productName: 'Olma',
        unit: 'KG',
        quantity: 2.5,
        amount: 50000,
        costPrice: 14000, // cost = 35000
        createdAt: new Date('2027-01-10T19:10:00.000Z'),
      },
      {
        saleId: 99,
        storeId: 2,
        branchId: 1,
        productId: 201,
        productName: 'Boshqa do\'kon tovari',
        unit: 'PIECE',
        quantity: 10,
        amount: 999999,
        costPrice: 50000,
        createdAt: new Date('2027-01-10T10:00:00.000Z'),
      },
    ];

    // 2027-01-10 da 1 dona Coca-Cola qaytarilgan (chegirma ulushi bilan 18000, tannarxi 12000)
    dataSource.returns = [
      {
        id: 1,
        storeId: 1,
        branchId: 1,
        amount: 18000,
        createdAt: new Date('2027-01-10T18:55:00.000Z'),
      },
    ];
    dataSource.returnItems = [
      {
        returnId: 1,
        storeId: 1,
        branchId: 1,
        productId: 101,
        quantity: 1,
        amount: 18000,
        costAmount: 12000,
        createdAt: new Date('2027-01-10T18:55:00.000Z'),
      },
    ];

    dataSource.customerPayments = [
      {
        id: 1,
        storeId: 1,
        branchId: 1,
        amount: 25000,
        createdAt: new Date('2027-01-10T12:00:00.000Z'),
      },
    ];

    // Faol xarajat 20000, bekor qilingan xarajat 90000 (hisobga kirmaydi!)
    dataSource.expenses = [
      { id: 1, storeId: 1, branchId: 1, amount: 20000, spentAt: '2027-01-10', cancelledAt: null },
      { id: 2, storeId: 1, branchId: 1, amount: 90000, spentAt: '2027-01-10', cancelledAt: new Date() },
      { id: 3, storeId: 2, branchId: 1, amount: 500000, spentAt: '2027-01-10', cancelledAt: null },
    ];

    dataSource.lowStock = [
      {
        storeId: 1,
        product: { id: 101, name: 'Coca-Cola 1,5 l', unit: 'PIECE' },
        branch: { id: 1, name: 'Asosiy filial' },
        quantity: 2,
        minStock: 10,
      },
      {
        storeId: 2,
        product: { id: 202, name: 'Begona tovar', unit: 'PIECE' },
        branch: { id: 1, name: 'Begona filial' },
        quantity: 0,
        minStock: 5,
      },
    ];

    dataSource.stockValues = [
      {
        storeId: 1,
        branchId: 1,
        category: { id: 1, name: 'Ichimliklar' },
        quantity: 10,
        costPrice: 12000,
        salePrice: 18000,
      },
      {
        storeId: 2,
        branchId: 1,
        category: { id: 2, name: 'Begona' },
        quantity: 100,
        costPrice: 10000,
        salePrice: 20000,
      },
    ];

    dataSource.debtors = [
      {
        storeId: 1,
        customer: { id: 1, fullName: 'Sardor', phone: '+998901112233', debtLimit: 500000 },
        debt: 150000,
        lastDebtAt: new Date('2027-01-10T10:00:00.000Z'),
        lastPaymentAt: new Date('2027-01-05T10:00:00.000Z'),
      },
      {
        storeId: 1,
        customer: { id: 2, fullName: 'Dilshod', phone: '+998901112244', debtLimit: null },
        debt: 300000,
        lastDebtAt: new Date('2027-01-09T10:00:00.000Z'),
        lastPaymentAt: null,
      },
      {
        storeId: 2,
        customer: { id: 9, fullName: 'Begona mijoz', phone: '+998909998877', debtLimit: null },
        debt: 800000,
        lastDebtAt: null,
        lastPaymentAt: null,
      },
    ];
  });

  it('Toshkent kuni chegarasi to\'g\'ri: 23:50 va 00:10 har xil kunlarga tushadi', async () => {
    const day10 = await service.getSummary(ownerA, '2027-01-10');
    const day11 = await service.getSummary(ownerA, '2027-01-11');

    expect(day10.salesCount).toBe(1);
    expect(day10.revenue).toBe(100000); // deliveryFee ayrilgan
    expect(day10.returns).toBe(18000);
    expect(day10.net).toBe(82000);
    expect(day10.customerPayments).toBe(25000);
    expect(day10.expenses).toBe(20000); // bekor qilingan 90000 kirmaydi
    // costOfGoods = 60000 - 12000 = 48000 -> grossProfit = 82000 - 48000 = 34000
    expect(day10.grossProfit).toBe(34000);

    expect(day11.salesCount).toBe(1);
    expect(day11.revenue).toBe(50000);
    expect(day11.returns).toBe(0);
    expect(day11.net).toBe(50000);
    expect(day11.grossProfit).toBe(15000); // 50000 - 35000
  });

  it('Σ sales-daily.net === kunlik summary.net yig\'indisi (savdosiz kunlar 0 bilan)', async () => {
    const daily = await service.getSalesDaily(ownerA, '2027-01-09', '2027-01-12');
    expect(daily).toHaveLength(4);
    expect(daily[0]).toMatchObject({ date: '2027-01-09', salesCount: 0, net: 0 });
    expect(daily[3]).toMatchObject({ date: '2027-01-12', salesCount: 0, net: 0 });

    const dailyNetSum = daily.reduce((sum, r) => sum + r.net, 0);
    let summaryNetSum = 0;
    for (const d of daily) {
      const s = await service.getSummary(ownerA, d.date);
      summaryNetSum += s.net;
    }
    expect(dailyNetSum).toBe(132000);
    expect(summaryNetSum).toBe(dailyNetSum);
  });

  it('chegirmali va qaytarilgan chek bilan foyda hisobi (faqat faol xarajatlar ayiriladi)', async () => {
    const profit = await service.getProfit(ownerA, '2027-01-10', '2027-01-11');
    expect(profit.revenue).toBe(132000); // (100000 - 18000) + 50000
    expect(profit.costOfGoods).toBe(83000); // (60000 - 12000) + 35000
    expect(profit.grossProfit).toBe(49000);
    expect(profit.expenses).toBe(20000);
    expect(profit.netProfit).toBe(29000);
    expect(profit.byDay).toHaveLength(2);
  });

  it('foyda va tovar qiymati faqat OWNER ga ko\'rinadi', async () => {
    const managerSummary = await service.getSummary(managerA, '2027-01-10');
    expect(managerSummary.grossProfit).toBeNull();

    const managerTop = await service.getTopProducts(managerA, '2027-01-10', '2027-01-11');
    expect(managerTop.every((r) => r.profit === null)).toBe(true);

    const ownerTop = await service.getTopProducts(ownerA, '2027-01-10', '2027-01-11');
    expect(ownerTop[0].product.id).toBe(101);
    expect(ownerTop[0].quantity).toBe(4); // 5 - 1 qaytarilgan
    expect(ownerTop[0].revenue).toBe(82000); // 100000 - 18000
    expect(ownerTop[0].profit).toBe(34000); // 82000 - 48000

    await expect(service.getProfit(managerA, '2027-01-10', '2027-01-11')).rejects.toMatchObject({
      code: ErrorCode.FORBIDDEN,
    });
    await expect(service.getStockValue(managerA)).rejects.toMatchObject({
      code: ErrorCode.FORBIDDEN,
    });

    const stockValue = await service.getStockValue(ownerA);
    expect(stockValue.totalCost).toBe(120000);
    expect(stockValue.totalRetail).toBe(180000);
  });

  it('boshqa do\'kon ma\'lumotlari hisobotga kirmaydi', async () => {
    const debtorsA = await service.getDebtors(ownerA);
    expect(debtorsA.map((d) => d.customer.fullName)).toEqual(['Dilshod', 'Sardor']);

    const debtorsB = await service.getDebtors(ownerB);
    expect(debtorsB.map((d) => d.customer.fullName)).toEqual(['Begona mijoz']);

    const lowA = await service.getLowStock(ownerA);
    expect(lowA).toHaveLength(1);
    expect(lowA[0].product.name).toBe('Coca-Cola 1,5 l');
  });

  it('davr validatsiyasi: from > to, 366 kundan ko\'p va noto\'g\'ri sana 400 beradi', async () => {
    await expect(service.getSalesDaily(ownerA, '2027-01-20', '2027-01-10')).rejects.toMatchObject({
      code: ErrorCode.VALIDATION_ERROR,
    });
    await expect(service.getSalesDaily(ownerA, '2026-01-01', '2027-01-02')).rejects.toMatchObject({
      code: ErrorCode.VALIDATION_ERROR,
    });
    await expect(service.getSummary(ownerA, '2027-02-30')).rejects.toMatchObject({
      code: ErrorCode.VALIDATION_ERROR,
    });
  });

  it('Excel fayllar ochiladi, sarlavha qalin, pul ustunlari # ##0 va raqamlar JSON bilan bir xil', async () => {
    const dailyJson = await service.getSalesDaily(ownerA, '2027-01-10', '2027-01-11');
    const dailyXlsx = await service.exportSalesDailyExcel(ownerA, '2027-01-10', '2027-01-11');
    expect(dailyXlsx.filename).toBe('savdo_2027-01-10_2027-01-11.xlsx');

    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(dailyXlsx.buffer as unknown as Parameters<typeof wb.xlsx.load>[0]);
    const sheet = wb.worksheets[0];
    expect(sheet.getRow(1).font?.bold).toBe(true);
    expect(sheet.getColumn(3).numFmt).toBe(MONEY_NUM_FMT);
    expect(sheet.getRow(2).getCell(5).value).toBe(dailyJson[0].net);
    expect(sheet.getRow(3).getCell(5).value).toBe(dailyJson[1].net);

    // Manager top-tovarlar Excel'ida foyda ustuni bo'lmasligi kerak
    const topManagerXlsx = await service.exportTopProductsExcel(managerA, '2027-01-10', '2027-01-11');
    expect(topManagerXlsx.filename).toBe('top-tovarlar_2027-01-10_2027-01-11.xlsx');
    const wbTop = new ExcelJS.Workbook();
    await wbTop.xlsx.load(topManagerXlsx.buffer as unknown as Parameters<typeof wbTop.xlsx.load>[0]);
    expect(wbTop.worksheets[0].columnCount).toBe(4);

    // OWNER top-tovarlar Excel'ida foyda ustuni bo'ladi
    const topOwnerXlsx = await service.exportTopProductsExcel(ownerA, '2027-01-10', '2027-01-11');
    const wbTopOwner = new ExcelJS.Workbook();
    await wbTopOwner.xlsx.load(topOwnerXlsx.buffer as unknown as Parameters<typeof wbTopOwner.xlsx.load>[0]);
    expect(wbTopOwner.worksheets[0].columnCount).toBe(5);
    expect(wbTopOwner.worksheets[0].getRow(2).getCell(5).value).toBe(34000);
  });

  it('barcha SQL generatorlarida "storeId" = $1 filtri mavjud (tenant xavfsizligi)', () => {
    const fromUtc = new Date('2027-01-09T19:00:00.000Z');
    const toUtc = new Date('2027-01-11T19:00:00.000Z');
    const queries = [
      REPORT_SQL_BUILDERS.buildSalesDailySql(1, '2027-01-10', '2027-01-11', fromUtc, toUtc),
      REPORT_SQL_BUILDERS.buildProfitDailySql(1, '2027-01-10', '2027-01-11', fromUtc, toUtc),
      REPORT_SQL_BUILDERS.buildTopProductsSql(1, fromUtc, toUtc, 'revenue', 20),
      REPORT_SQL_BUILDERS.buildLowStockSql(1),
      REPORT_SQL_BUILDERS.buildStockValueSql(1),
      REPORT_SQL_BUILDERS.buildDebtorsSql(1),
    ];

    for (const q of queries) {
      expect(q.text).toContain('"storeId" = $1');
      expect(q.values[0]).toBe(1);
    }
    expect(queries[0].text).toContain('generate_series');
    expect(queries[1].text).toContain('generate_series');
  });
});
