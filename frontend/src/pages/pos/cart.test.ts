import { describe, expect, it } from 'vitest';
import {
  addProduct,
  cartQty,
  cartSubtotal,
  cartTotal,
  discountAmount,
  isValidCart,
  lineAmount,
  removeLine,
  roundQty,
  setQuantity,
  type CartLine,
  type PosProduct,
} from './cart';

const bread: PosProduct = {
  id: 1,
  name: 'Non',
  barcode: '4780000000001',
  unit: 'PIECE',
  salePrice: 5000,
  categoryId: 1,
  available: 10,
  imageUrl: null,
};

const apples: PosProduct = {
  id: 2,
  name: 'Olma',
  barcode: null,
  unit: 'KG',
  salePrice: 12000,
  categoryId: 2,
  available: 50.5,
  imageUrl: null,
};

describe('savatcha hisobi (usePosCart mantig\'i)', () => {
  it('dona tovar qo\'shilganda miqdor 1 bo\'ladi va summa narxga teng', () => {
    const lines = addProduct([], bread);
    expect(lines).toHaveLength(1);
    expect(lines[0].quantity).toBe(1);
    expect(lineAmount(lines[0])).toBe(5000);
  });

  it('bir xil tovar qayta qo\'shilsa miqdor ustiga qo\'shiladi', () => {
    let lines = addProduct([], bread);
    lines = addProduct(lines, bread);
    lines = addProduct(lines, bread);
    expect(lines).toHaveLength(1);
    expect(lines[0].quantity).toBe(3);
    expect(cartSubtotal(lines)).toBe(15000);
  });

  it('kg tovar kasrli miqdorda qo\'shiladi va summasi to\'g\'ri hisoblanadi', () => {
    let lines = addProduct([], apples, 1.25);
    expect(lines[0].quantity).toBe(1.25);
    expect(lineAmount(lines[0])).toBe(15000); // 1.25 × 12000

    lines = addProduct(lines, apples, 0.5);
    expect(lines[0].quantity).toBe(1.75);
    expect(lineAmount(lines[0])).toBe(21000); // 1.75 × 12000
  });

  it('kg summa butun so\'mga yaxlitlanadi: 0.333 kg × 12000 = 3996', () => {
    const lines = addProduct([], apples, 0.333);
    expect(lineAmount(lines[0])).toBe(3996);
  });

  it('miqdor qoldiqdan oshmaydi', () => {
    const lines = addProduct([], bread, 25);
    expect(lines[0].quantity).toBe(10);
    expect(addProduct(lines, bread, 1)[0].quantity).toBe(10);
  });

  it('qoldig\'i 0 tovar qo\'shilmaydi', () => {
    expect(addProduct([], { ...bread, available: 0 })).toEqual([]);
  });

  it('miqdorni 0 qilish qatorni o\'chiradi', () => {
    let lines = addProduct([], bread);
    lines = addProduct(lines, apples, 2);
    const afterZero = setQuantity(lines, bread.id, 0);
    expect(afterZero).toHaveLength(1);
    expect(afterZero[0].productId).toBe(apples.id);

    expect(removeLine(lines, apples.id)).toHaveLength(1);
  });

  it('setQuantity qoldiqdan oshsa qoldiq bilan cheklaydi va 3 xonaga yaxlitlaydi', () => {
    const lines = addProduct([], apples, 1);
    expect(setQuantity(lines, apples.id, 999)[0].quantity).toBe(50.5);
    expect(setQuantity(lines, apples.id, 1.23456)[0].quantity).toBe(1.235);
    expect(roundQty(1.23456)).toBe(1.235);
  });

  it('jami: aralash savatcha (dona + kg) to\'g\'ri yig\'iladi', () => {
    let lines = addProduct([], bread, 2); // 10 000
    lines = addProduct(lines, apples, 1.5); // 18 000
    expect(cartSubtotal(lines)).toBe(28000);
    expect(cartQty(lines)).toBe(3.5);
  });

  it('chegirma foiz va summa bilan hisoblanadi, jamidan oshmaydi', () => {
    const lines: CartLine[] = addProduct(addProduct([], bread, 3), apples, 1); // 15 000 + 12 000
    expect(cartSubtotal(lines)).toBe(27000);

    expect(discountAmount(27000, { type: 'PERCENT', value: 10 })).toBe(2700);
    // arxitektura.md 7.6 va T-33 (PR #98): foizli chegirma pastga yaxlitlanadi
    expect(discountAmount(99999, { type: 'PERCENT', value: 5 })).toBe(4999);
    expect(cartTotal(lines, { type: 'PERCENT', value: 10 })).toBe(24300);
    expect(cartTotal(lines, { type: 'AMOUNT', value: 5000 })).toBe(22000);
    expect(cartTotal(lines, { type: 'AMOUNT', value: 999999 })).toBe(0);
    expect(cartTotal(lines, null)).toBe(27000);
    expect(discountAmount(27000, { type: 'PERCENT', value: 150 })).toBe(27000);
  });

  it('localStorage dan buzilgan qiymat kelsa savatcha qabul qilinmaydi', () => {
    expect(isValidCart(null)).toBe(false);
    expect(isValidCart([{ productId: 'x' }])).toBe(false);
    expect(isValidCart(addProduct([], bread))).toBe(true);
  });
});
