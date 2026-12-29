import { isQuantityValid } from '../catalog/quantity.js';
import { Unit } from '../catalog/dto/index.js';

/**
 * T-44 Excel import: bitta qatorni tekshirish (arxitektura.md 7.3).
 * Ustunlar tartibi: Nomi, Shtrix-kod, Toifa, Birlik, Sotuv narxi, Kam qolgan chegarasi.
 * Bu fayl bazaga tegmaydi — faqat sof mantiq, shuning uchun testlash oson.
 */
export interface ImportRowValue {
  row: number; // Excel'dagi qator raqami (sarlavha 1-qator, ma'lumot 2-qatordan)
  name: string;
  barcode: string | null;
  categoryName: string | null;
  unit: Unit;
  salePrice: number;
  minStock: number | null;
}

export type ImportRowResult =
  | { ok: true; value: ImportRowValue }
  | { ok: false; row: number; message: string };

const BARCODE_RE = /^[A-Za-z0-9]{4,32}$/;

/** Excel birlik matnini Unit ga aylantiradi (katta-kichik harf va bo'shliqqa qaramaydi). */
const UNIT_NAMES: Record<string, Unit> = {
  dona: Unit.PIECE,
  piece: Unit.PIECE,
  kg: Unit.KG,
  kilo: Unit.KG,
  kilogramm: Unit.KG,
  litr: Unit.LITER,
  liter: Unit.LITER,
  metr: Unit.METER,
  meter: Unit.METER,
};

export function parseUnit(text: string): Unit | null {
  const key = text.trim().toLowerCase();
  return UNIT_NAMES[key] ?? null;
}

/**
 * Excel katagining qiymati: oddiy son/matn, yoki formula bo'lsa `{ formula, result }`.
 * Formulani hisoblamaymiz — faqat tayyor natijani (result) olamiz (TZ: "formula emas — qiymat").
 */
export function cellValue(raw: unknown): unknown {
  if (raw && typeof raw === 'object' && 'result' in raw) {
    return (raw as { result?: unknown }).result ?? null;
  }
  return raw;
}

/** Faqat matn, son, mantiqiy qiymat va sanani matnga aylantiradi (obyekt — null). */
function toText(v: unknown): string | null {
  let s: string;
  if (typeof v === 'string') s = v;
  else if (typeof v === 'number' || typeof v === 'boolean') s = String(v);
  else if (v instanceof Date) s = v.toISOString();
  else return null;
  s = s.trim();
  return s === '' ? null : s;
}

function toNumber(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  if (typeof v === 'number') return Number.isFinite(v) ? v : NaN;
  const s = toText(v);
  if (s === null) return NaN;
  const cleaned = s.replace(/\s/g, '').replace(',', '.');
  if (cleaned === '') return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : NaN;
}

/** Bitta qatorni tekshiradi. Xato bo'lsa sababini o'zbekcha qaytaradi. */
export function parseImportRow(rowNumber: number, cells: unknown[]): ImportRowResult {
  const fail = (message: string): ImportRowResult => ({ ok: false, row: rowNumber, message });
  const [rawName, rawBarcode, rawCategory, rawUnit, rawPrice, rawMinStock] = cells.map(cellValue);

  // 1. Nom — majburiy, 200 belgidan oshmasin.
  const name = toText(rawName);
  if (!name) return fail('Nom kiritilishi shart');
  if (name.length > 200) return fail("Nom 200 belgidan oshmasligi kerak");

  // 2. Shtrix-kod — ixtiyoriy, lekin bo'lsa 4–32 harf/raqam.
  const barcode = toText(rawBarcode);
  if (barcode && !BARCODE_RE.test(barcode)) {
    return fail("Shtrix-kod faqat raqam va harfdan iborat, 4–32 belgi bo'lishi kerak");
  }

  // 3. Toifa — ixtiyoriy matn.
  const categoryName = toText(rawCategory);
  if (categoryName && categoryName.length > 100) {
    return fail("Toifa nomi 100 belgidan oshmasligi kerak");
  }

  // 4. Birlik — bo'sh bo'lsa dona (PIECE) hisoblanadi.
  const unitText = toText(rawUnit);
  const unit = unitText ? parseUnit(unitText) : Unit.PIECE;
  if (!unit) return fail(`Birlik notanish: "${unitText}". dona, kg, litr yoki metr yozing`);

  // 5. Sotuv narxi — majburiy, manfiy emas, butun son.
  const salePrice = toNumber(rawPrice);
  if (salePrice === null) return fail('Sotuv narxi kiritilishi shart');
  if (Number.isNaN(salePrice)) return fail("Sotuv narxi son bo'lishi kerak");
  if (salePrice < 0) return fail("Sotuv narxi manfiy bo'lmaydi");
  if (!Number.isInteger(salePrice)) return fail("Sotuv narxi butun son bo'lishi kerak");

  // 6. Kam qolgan chegarasi — ixtiyoriy, birlikka mos (PIECE uchun 1.5 xato).
  let minStock: number | null = null;
  if (toText(rawMinStock) !== null) {
    const m = toNumber(rawMinStock);
    if (m === null || Number.isNaN(m)) return fail("Kam qolgan chegarasi son bo'lishi kerak");
    if (!isQuantityValid(unit, m)) {
      return fail("Kam qolgan chegarasi birlikka mos emas (dona — butun son)");
    }
    minStock = m;
  }

  return {
    ok: true,
    value: { row: rowNumber, name, barcode, categoryName, unit, salePrice, minStock },
  };
}
