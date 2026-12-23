import { describe, expect, it } from 'vitest';
import { buildReceipt, formatReceiptNo } from './receipt-builder.js';

describe('receipt-builder.ts', () => {
  it('formatReceiptNo raqamni 6 xonaga to\'ldiradi', () => {
    expect(formatReceiptNo(1)).toBe('№ 000001');
    expect(formatReceiptNo(128)).toBe('№ 000128');
    expect(formatReceiptNo(1234567)).toBe('№ 1234567');
  });

  it("faqat nol bo'lmagan to'lovlarni, qaytimni va umumiy qarzni chiqaradi", () => {
    const receipt = buildReceipt({
      storeName: 'Baraka market',
      storePhone: '+998901234567',
      storeAddress: 'Chilonzor',
      branchName: 'Asosiy filial',
      saleNumber: 128,
      createdAt: '2026-12-28T05:12:44.120Z',
      cashierName: 'Aliyev Jasur',
      customerName: 'Karimov Aziz',
      lines: [
        { name: 'Coca-Cola 1,5 l', unit: 'PIECE', quantity: 2, unitPrice: 12000, amount: 24000 },
      ],
      subtotal: 24000,
      discountAmount: 0,
      deliveryFee: 0,
      total: 24000,
      cashAmount: 14000,
      cardAmount: 0,
      transferAmount: 0,
      debtAmount: 10000,
      cashReceived: 20000,
      customerDebtAfter: 50000,
      footer: 'Xaridingiz uchun rahmat!',
      width: 80,
    });

    expect(receipt.receiptNo).toBe('№ 000128');
    expect(receipt.payments).toEqual([
      { method: 'CASH', amount: 14000 },
      { method: 'DEBT', amount: 10000 },
    ]);
    expect(receipt.change).toBe(6000);
    expect(receipt.customerDebtAfter).toBe(50000);
  });

  it("qarzga sotilmaganda customerDebtAfter null bo'ladi", () => {
    const receipt = buildReceipt({
      storeName: 'Baraka market',
      storePhone: null,
      storeAddress: null,
      branchName: 'Asosiy filial',
      saleNumber: 5,
      createdAt: '2026-12-28T05:12:44.120Z',
      cashierName: 'Aliyev Jasur',
      customerName: null,
      lines: [],
      subtotal: 10000,
      discountAmount: 0,
      deliveryFee: 0,
      total: 10000,
      cashAmount: 0,
      cardAmount: 10000,
      transferAmount: 0,
      debtAmount: 0,
      cashReceived: null,
      customerDebtAfter: 99999,
      footer: null,
      width: 58,
    });

    expect(receipt.payments).toEqual([{ method: 'CARD', amount: 10000 }]);
    expect(receipt.change).toBeNull();
    expect(receipt.customerDebtAfter).toBeNull();
    expect(receipt.width).toBe(58);
  });
});
