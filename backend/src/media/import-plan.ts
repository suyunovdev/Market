import { Unit } from '../catalog/dto/index.js';
import type { ImportRowResult, ImportRowValue } from './import-row.js';

/**
 * T-44 Excel import: `dryRun` rejasi (sof funksiya, bazaga tegmaydi).
 * Tekshirilgan qatorlar va bazadagi mavjud tovarlarni olib,
 * har qator nima bo'lishini aytadi: yaratiladi, yangilanadi, o'tkazib yuboriladi yoki xato.
 */
export interface ExistingProduct {
  id: number;
  barcode: string | null;
  name: string;
  unit: Unit;
  salePrice: number;
  minStock: number | null;
  categoryName: string | null;
}

export type PlanAction =
  | { kind: 'create'; row: number; value: ImportRowValue }
  | { kind: 'update'; row: number; value: ImportRowValue; productId: number; changes: string[] }
  | { kind: 'skip'; row: number; value: ImportRowValue; productId: number };

export interface ImportPlan {
  created: number;
  updated: number;
  skipped: number;
  errors: { row: number; message: string }[];
  actions: PlanAction[];
}

/** Mavjud tovardan qaysi maydonlar o'zgarishini sanaydi (bo'sh — o'zgarish yo'q). */
function changedFields(old: ExistingProduct, row: ImportRowValue): string[] {
  const changes: string[] = [];
  if (old.name !== row.name) changes.push('name');
  if (old.salePrice !== row.salePrice) changes.push('salePrice');
  if (old.unit !== row.unit) changes.push('unit');
  if (row.minStock !== null && old.minStock !== row.minStock) changes.push('minStock');
  if (row.categoryName !== null && old.categoryName !== row.categoryName) changes.push('categoryName');
  return changes;
}

export function buildImportPlan(results: ImportRowResult[], existing: ExistingProduct[]): ImportPlan {
  const byBarcode = new Map<string, ExistingProduct>();
  for (const p of existing) {
    if (p.barcode) byBarcode.set(p.barcode, p);
  }

  const plan: ImportPlan = { created: 0, updated: 0, skipped: 0, errors: [], actions: [] };
  const fileBarcodes = new Set<string>();

  for (const res of results) {
    if (!res.ok) {
      plan.errors.push({ row: res.row, message: res.message });
      continue;
    }
    const value = res.value;

    // Bitta faylda bir xil shtrix-kod ikki marta kelsa — ikkinchisi xato.
    if (value.barcode) {
      if (fileBarcodes.has(value.barcode)) {
        plan.errors.push({ row: value.row, message: 'Shtrix-kod faylda takrorlangan' });
        continue;
      }
      fileBarcodes.add(value.barcode);
    }

    const old = value.barcode ? byBarcode.get(value.barcode) : undefined;
    if (old) {
      const changes = changedFields(old, value);
      if (changes.length === 0) {
        plan.skipped++;
        plan.actions.push({ kind: 'skip', row: value.row, value, productId: old.id });
      } else {
        plan.updated++;
        plan.actions.push({ kind: 'update', row: value.row, value, productId: old.id, changes });
      }
    } else {
      plan.created++;
      plan.actions.push({ kind: 'create', row: value.row, value });
    }
  }

  return plan;
}
