import ExcelJS from 'exceljs';
import type {
  DebtorRowDto,
  LowStockRowDto,
  SalesDailyRowDto,
  TopProductRowDto,
} from './dto/index.js';

export const MONEY_NUM_FMT = '# ##0';
export const XLSX_CONTENT_TYPE =
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

export interface ExcelFileResult {
  filename: string;
  buffer: Buffer;
}

function styleHeaderRow(sheet: ExcelJS.Worksheet): void {
  const header = sheet.getRow(1);
  header.font = { bold: true };
  header.alignment = { vertical: 'middle' };
}

async function toBuffer(workbook: ExcelJS.Workbook): Promise<Buffer> {
  const raw = await workbook.xlsx.writeBuffer();
  return Buffer.from(raw);
}

/** `savdo_{from}_{to}.xlsx` */
export async function buildSalesDailyExcel(
  rows: SalesDailyRowDto[],
  from: string,
  to: string,
): Promise<ExcelFileResult> {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Kunlik savdo');

  sheet.columns = [
    { header: 'Sana', key: 'date', width: 14 },
    { header: 'Cheklar soni', key: 'salesCount', width: 14 },
    { header: 'Tushum', key: 'revenue', width: 16, style: { numFmt: MONEY_NUM_FMT } },
    { header: 'Qaytarish', key: 'returns', width: 16, style: { numFmt: MONEY_NUM_FMT } },
    { header: 'Sof savdo', key: 'net', width: 16, style: { numFmt: MONEY_NUM_FMT } },
    { header: 'Naqd', key: 'cash', width: 16, style: { numFmt: MONEY_NUM_FMT } },
    { header: 'Karta', key: 'card', width: 16, style: { numFmt: MONEY_NUM_FMT } },
    { header: "O'tkazma", key: 'transfer', width: 16, style: { numFmt: MONEY_NUM_FMT } },
    { header: 'Qarz', key: 'debt', width: 16, style: { numFmt: MONEY_NUM_FMT } },
  ];

  styleHeaderRow(sheet);
  for (const row of rows) {
    sheet.addRow(row);
  }

  return {
    filename: `savdo_${from}_${to}.xlsx`,
    buffer: await toBuffer(wb),
  };
}

/** `top-tovarlar_{from}_{to}.xlsx` — `profit` ustuni faqat OWNER uchun. */
export async function buildTopProductsExcel(
  rows: TopProductRowDto[],
  from: string,
  to: string,
  includeProfit: boolean,
): Promise<ExcelFileResult> {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Top tovarlar');

  const columns: Partial<ExcelJS.Column>[] = [
    { header: 'Tovar', key: 'name', width: 28 },
    { header: 'Birlik', key: 'unit', width: 12 },
    { header: 'Miqdor', key: 'quantity', width: 14 },
    { header: 'Tushum', key: 'revenue', width: 16, style: { numFmt: MONEY_NUM_FMT } },
  ];
  if (includeProfit) {
    columns.push({ header: 'Foyda', key: 'profit', width: 16, style: { numFmt: MONEY_NUM_FMT } });
  }
  sheet.columns = columns;

  styleHeaderRow(sheet);
  for (const row of rows) {
    sheet.addRow({
      name: row.product.name,
      unit: row.product.unit,
      quantity: row.quantity,
      revenue: row.revenue,
      ...(includeProfit ? { profit: row.profit ?? 0 } : {}),
    });
  }

  return {
    filename: `top-tovarlar_${from}_${to}.xlsx`,
    buffer: await toBuffer(wb),
  };
}

/** `kam-qolgan_{sana}.xlsx` */
export async function buildLowStockExcel(
  rows: LowStockRowDto[],
  date: string,
): Promise<ExcelFileResult> {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Kam qolgan');

  sheet.columns = [
    { header: 'Tovar', key: 'product', width: 28 },
    { header: 'Birlik', key: 'unit', width: 12 },
    { header: 'Filial', key: 'branch', width: 20 },
    { header: 'Qoldiq', key: 'quantity', width: 14 },
    { header: 'Minimal chegara', key: 'minStock', width: 16 },
  ];

  styleHeaderRow(sheet);
  for (const row of rows) {
    sheet.addRow({
      product: row.product.name,
      unit: row.product.unit,
      branch: row.branch.name,
      quantity: row.quantity,
      minStock: row.minStock,
    });
  }

  return {
    filename: `kam-qolgan_${date}.xlsx`,
    buffer: await toBuffer(wb),
  };
}

/** `qarzdorlar_{sana}.xlsx` */
export async function buildDebtorsExcel(
  rows: DebtorRowDto[],
  date: string,
): Promise<ExcelFileResult> {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Qarzdorlar');

  sheet.columns = [
    { header: 'Mijoz', key: 'fullName', width: 26 },
    { header: 'Telefon', key: 'phone', width: 18 },
    { header: 'Qarz', key: 'debt', width: 16, style: { numFmt: MONEY_NUM_FMT } },
    { header: 'Qarz limiti', key: 'debtLimit', width: 16, style: { numFmt: MONEY_NUM_FMT } },
    { header: 'Oxirgi qarz', key: 'lastDebtAt', width: 22 },
    { header: "Oxirgi to'lov", key: 'lastPaymentAt', width: 22 },
  ];

  styleHeaderRow(sheet);
  for (const row of rows) {
    sheet.addRow({
      fullName: row.customer.fullName,
      phone: row.customer.phone,
      debt: row.debt,
      debtLimit: row.customer.debtLimit,
      lastDebtAt: row.lastDebtAt,
      lastPaymentAt: row.lastPaymentAt,
    });
  }

  return {
    filename: `qarzdorlar_${date}.xlsx`,
    buffer: await toBuffer(wb),
  };
}
