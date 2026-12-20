import ExcelJS from 'exceljs';
import { IMPORT_COLUMNS } from './excel-file.js';

/**
 * T-44: import uchun bo'sh `.xlsx` shablon yasaydi.
 * Sarlavha qatori `excel-file.ts` kutgan ustunlar bilan bir xil bo'lishi shart —
 * shuning uchun ustunlar shu yerda bir joyda turadi va test bilan tekshiriladi.
 */
export const IMPORT_HEADERS = [
  'Nomi',
  'Shtrix-kod',
  'Toifa',
  'Birlik',
  'Sotuv narxi',
  'Kam qolgan chegarasi',
];

/** Namuna qator: o'quvchi shablonni ochganda qanday to'ldirishni ko'radi. */
const SAMPLE_ROW = ['Olma', '123456', 'Meva', 'kg', 12000, 5];

/** Shablon `.xlsx` faylini baytlar (Buffer) sifatida qaytaradi. */
export async function buildImportTemplate(): Promise<Buffer> {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet('Mahsulotlar');

  sheet.addRow(IMPORT_HEADERS);
  sheet.getRow(1).font = { bold: true };
  sheet.addRow(SAMPLE_ROW);

  for (let col = 1; col <= IMPORT_COLUMNS; col++) {
    sheet.getColumn(col).width = 22;
  }

  const data = await workbook.xlsx.writeBuffer();
  return Buffer.from(data);
}
