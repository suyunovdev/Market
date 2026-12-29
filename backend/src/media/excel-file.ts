import ExcelJS from 'exceljs';
import { parseImportRow, type ImportRowResult } from './import-row.js';

/**
 * T-44 Excel import: `.xlsx` faylni o'qib, har bir qatorni tekshiradi.
 * Ustunlar tartibi (arxitektura.md 7.3): Nomi, Shtrix-kod, Toifa, Birlik, Sotuv narxi, Kam qolgan chegarasi.
 * 1-qator — sarlavha, shuning uchun o'qish 2-qatordan boshlanadi.
 * Bu fayl bazaga tegmaydi — faqat fayl va sof mantiq.
 */
export const IMPORT_COLUMNS = 6;
export const MAX_IMPORT_ROWS = 5000;
export const MAX_IMPORT_FILE_BYTES = 2 * 1024 * 1024; // 2 MB

export type ExcelReadResult =
  | { ok: true; rows: ImportRowResult[] }
  | { ok: false; message: string };

/** Qatorning 6 ta katagini massivga oladi (bo'sh katak — null). */
function rowCells(row: ExcelJS.Row): unknown[] {
  const cells: unknown[] = [];
  for (let col = 1; col <= IMPORT_COLUMNS; col++) {
    const value = row.getCell(col).value;
    cells.push(value ?? null);
  }
  return cells;
}

/** Qator butunlay bo'shmi? (Excel'da oxirida bo'sh qatorlar bo'ladi) */
function isEmptyRow(cells: unknown[]): boolean {
  return cells.every((v) => v === null || v === undefined || (typeof v === 'string' && v.trim() === ''));
}

/** Xom baytlardan `.xlsx` faylni o'qib, tekshirilgan qatorlar ro'yxatini qaytaradi. */
export async function readImportFile(data: Buffer): Promise<ExcelReadResult> {
  if (data.length === 0) return { ok: false, message: 'Fayl bo\'sh' };
  if (data.length > MAX_IMPORT_FILE_BYTES) {
    return { ok: false, message: 'Fayl hajmi 2 MB dan oshmasligi kerak' };
  }

  const workbook = new ExcelJS.Workbook();
  try {
    // exceljs o'zining `Buffer` turini kutadi — Node Buffer bilan bir xil baytlar, cast kerak.
    await workbook.xlsx.load(data as unknown as ExcelJS.Buffer);
  } catch {
    return { ok: false, message: 'Fayl .xlsx formatida emas yoki buzilgan' };
  }

  const sheet = workbook.worksheets[0];
  if (!sheet) return { ok: false, message: 'Faylda sahifa topilmadi' };

  const rows: ImportRowResult[] = [];
  for (let r = 2; r <= sheet.rowCount; r++) {
    const row = sheet.getRow(r);
    const cells = rowCells(row);
    if (isEmptyRow(cells)) continue;
    rows.push(parseImportRow(row.number, cells));
    if (rows.length > MAX_IMPORT_ROWS) {
      return { ok: false, message: `Qatorlar soni ${MAX_IMPORT_ROWS} dan oshmasligi kerak` };
    }
  }

  if (rows.length === 0) return { ok: false, message: 'Faylda ma\'lumot qatori yo\'q' };
  return { ok: true, rows };
}
