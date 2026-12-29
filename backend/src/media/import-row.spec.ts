import { describe, expect, it } from 'vitest';
import { Unit } from '../catalog/dto/index.js';
import { cellValue, parseImportRow, parseUnit } from './import-row.js';

describe('Birlik matnini Unit ga aylantirish', () => {
  it('o\'zbekcha va inglizcha nomlarni taniydi', () => {
    expect(parseUnit('dona')).toBe(Unit.PIECE);
    expect(parseUnit('KG')).toBe(Unit.KG);
    expect(parseUnit(' Litr ')).toBe(Unit.LITER);
    expect(parseUnit('metr')).toBe(Unit.METER);
  });

  it('notanish birlik uchun null qaytaradi', () => {
    expect(parseUnit('quti')).toBeNull();
    expect(parseUnit('')).toBeNull();
  });
});

describe('Excel qatorini tekshirish', () => {
  it('to\'g\'ri qatorni o\'qiydi', () => {
    const res = parseImportRow(2, ['Coca-Cola 1,5 l', '200000000001', 'Ichimliklar', 'dona', 12000, 5]);
    expect(res).toEqual({
      ok: true,
      value: {
        row: 2,
        name: 'Coca-Cola 1,5 l',
        barcode: '200000000001',
        categoryName: 'Ichimliklar',
        unit: Unit.PIECE,
        salePrice: 12000,
        minStock: 5,
      },
    });
  });

  it('nomi bo\'sh qator xato', () => {
    const res = parseImportRow(3, ['  ', null, null, 'dona', 1000, null]);
    expect(res.ok).toBe(false);
    if (!res.ok) expect(res.message).toContain('Nom');
  });

  it('narx manfiy yoki kasr bo\'lsa xato', () => {
    const neg = parseImportRow(4, ['Olma', null, null, 'kg', -100, null]);
    const frac = parseImportRow(5, ['Olma', null, null, 'kg', 100.5, null]);
    expect(neg.ok).toBe(false);
    expect(frac.ok).toBe(false);
  });

  it('narx vergul bilan yozilgan matn ham qabul qilinadi', () => {
    const res = parseImportRow(6, ['Choy', null, null, 'dona', ' 5 000 ', null]);
    expect(res.ok).toBe(true);
    if (res.ok) expect(res.value.salePrice).toBe(5000);
  });

  it('notanish birlik xato, bo\'sh birlik — dona', () => {
    const bad = parseImportRow(7, ['Olma', null, null, 'quti', 1000, null]);
    expect(bad.ok).toBe(false);
    const empty = parseImportRow(8, ['Olma', null, null, null, 1000, null]);
    expect(empty.ok).toBe(true);
    if (empty.ok) expect(empty.value.unit).toBe(Unit.PIECE);
  });

  it('minStock birlikka mos bo\'lmasa xato (dona uchun 1.5)', () => {
    const res = parseImportRow(9, ['Olma', null, null, 'dona', 1000, 1.5]);
    expect(res.ok).toBe(false);
    const kg = parseImportRow(10, ['Olma', null, null, 'kg', 1000, 1.5]);
    expect(kg.ok).toBe(true);
  });

  it('shtrix-kod formati noto\'g\'ri bo\'lsa xato', () => {
    const res = parseImportRow(11, ['Olma', 'ab', null, 'kg', 1000, null]);
    expect(res.ok).toBe(false);
  });

  it('formula katagidan tayyor natijani oladi', () => {
    expect(cellValue({ formula: 'A1*2', result: 4000 })).toBe(4000);
    expect(cellValue('matn')).toBe('matn');
  });
});
