import { describe, expect, it } from 'vitest';
import { Unit } from '../catalog/dto/index.js';
import { parseImportRow } from './import-row.js';
import { buildImportPlan, type ExistingProduct } from './import-plan.js';

const row = (n: number, name: string, barcode: string | null, price: number, unit = 'dona') =>
  parseImportRow(n, [name, barcode, null, unit, price, null]);

const existing: ExistingProduct[] = [
  { id: 1, barcode: '1111', name: 'Eski nom', unit: Unit.PIECE, salePrice: 1000, minStock: null, categoryName: null },
  { id: 2, barcode: '2222', name: 'Olma', unit: Unit.KG, salePrice: 8000, minStock: null, categoryName: null },
];

describe('dryRun rejasi', () => {
  it('3 yangi, 2 yangilanadigan, 1 xato qatorni sanaydi', () => {
    const results = [
      row(2, 'Yangi 1', '3333', 5000),
      row(3, 'Yangi 2', '4444', 6000),
      row(4, 'Yangi 3', '5555', 7000),
      row(5, 'Yangi nom', '1111', 1500),
      row(6, 'Olma', '2222', 9000, 'kg'),
      parseImportRow(7, ['', null, null, 'dona', 1000, null]),
    ];
    const plan = buildImportPlan(results, existing);
    expect(plan.created).toBe(3);
    expect(plan.updated).toBe(2);
    expect(plan.skipped).toBe(0);
    expect(plan.errors).toEqual([{ row: 7, message: 'Nom kiritilishi shart' }]);
    expect(plan.actions).toHaveLength(5);
    expect(plan.actions.filter((a) => a.kind === 'create')).toHaveLength(3);
  });

  it('o\'zgarish bo\'lmasa — o\'tkazib yuboradi', () => {
    const plan = buildImportPlan([row(2, 'Olma', '2222', 8000, 'kg')], existing);
    expect(plan.skipped).toBe(1);
    expect(plan.updated).toBe(0);
    expect(plan.actions[0].kind).toBe('skip');
  });

  it('yangilanishda qaysi maydonlar o\'zgarganini ko\'rsatadi', () => {
    const plan = buildImportPlan([row(2, 'Yangi nom', '1111', 1500)], existing);
    expect(plan.actions[0]).toMatchObject({
      kind: 'update',
      productId: 1,
      changes: ['name', 'salePrice'],
    });
  });

  it('shtrix-kodsiz qator har doim yangi tovar sifatida yaratiladi', () => {
    const plan = buildImportPlan([row(2, 'Shakar', null, 4000)], existing);
    expect(plan.created).toBe(1);
  });

  it('faylda bir xil shtrix-kod takrorlansa — ikkinchisi xato', () => {
    const plan = buildImportPlan([row(2, 'A', '9999', 1000), row(3, 'B', '9999', 2000)], existing);
    expect(plan.created).toBe(1);
    expect(plan.errors).toEqual([{ row: 3, message: 'Shtrix-kod faylda takrorlangan' }]);
  });
});
