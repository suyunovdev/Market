import ExcelJS from 'exceljs';
import { describe, expect, it } from 'vitest';
import { Unit } from '../catalog/dto/index.js';
import { readImportFile } from './excel-file.js';

/** Test uchun kichik .xlsx faylni xotirada yasaydi. */
async function makeXlsx(rows: unknown[][]): Promise<Buffer> {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet('Tovarlar');
  sheet.addRow(['Nomi', 'Shtrix-kod', 'Toifa', 'Birlik', 'Sotuv narxi', 'Kam qolgan chegarasi']);
  for (const row of rows) sheet.addRow(row);
  const buf = await wb.xlsx.writeBuffer();
  return Buffer.from(buf as ArrayBuffer);
}

const HEADER = ['Nomi', 'Shtrix-kod', 'Toifa', 'Birlik', 'Sotuv narxi', 'Kam qolgan chegarasi'];

describe('Excel faylini o\'qish', () => {
  it('sarlavhani tashlab, qatorlarni tekshiradi', async () => {
    const file = await makeXlsx([
      ['Coca-Cola 1,5 l', '200000000001', 'Ichimliklar', 'dona', 12000, 5],
      ['Olma', null, 'Mevalar', 'kg', 8000, null],
    ]);
    const res = await readImportFile(file);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.rows).toHaveLength(2);

    const first = res.rows[0];
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.value.row).toBe(2);
      expect(first.value.name).toBe('Coca-Cola 1,5 l');
      expect(first.value.unit).toBe(Unit.PIECE);
      expect(first.value.salePrice).toBe(12000);
    }
  });

  it('xato qatorni o\'tkazmaydi, qolganlarini qaytaradi', async () => {
    const file = await makeXlsx([
      ['Coca-Cola', '200000000001', null, 'dona', 12000, null],
      ['', null, null, 'dona', 1000, null], // nomi yo'q
      ['Olma', null, null, 'kg', -5, null], // narx manfiy
    ]);
    const res = await readImportFile(file);
    expect(res.ok).toBe(true);
    if (!res.ok) return;
    expect(res.rows).toHaveLength(3);
    expect(res.rows[0].ok).toBe(true);
    expect(res.rows[1].ok).toBe(false);
    expect(res.rows[2].ok).toBe(false);
  });

  it('butunlay bo\'sh qatorlarni tashlab ketadi', async () => {
    const file = await makeXlsx([['Olma', null, null, 'kg', 8000, null], [null, null, null, null, null, null]]);
    const res = await readImportFile(file);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.rows).toHaveLength(1);
  });

  it('formulali katakdan tayyor natijani o\'qiydi', async () => {
    const wb = new ExcelJS.Workbook();
    const sheet = wb.addWorksheet('Tovarlar');
    sheet.addRow(HEADER);
    sheet.addRow(['Choy', null, null, 'dona', { formula: '1000*5', result: 5000 }, null]);
    const buf = Buffer.from((await wb.xlsx.writeBuffer()) as ArrayBuffer);
    const res = await readImportFile(buf);
    expect(res.ok).toBe(true);
    if (res.ok && res.rows[0].ok) expect(res.rows[0].value.salePrice).toBe(5000);
  });

  it('buzilgan fayl yoki .xlsx bo\'lmagan faylni rad etadi', async () => {
    const res = await readImportFile(Buffer.from('%PDF-1.4 salom'));
    expect(res.ok).toBe(false);
  });

  it('bo\'sh fayl va sarlavhadan boshqa qatori yo\'q fayl xato', async () => {
    const empty = await readImportFile(Buffer.alloc(0));
    expect(empty.ok).toBe(false);
    const noRows = await readImportFile(await makeXlsx([]));
    expect(noRows.ok).toBe(false);
  });
});
