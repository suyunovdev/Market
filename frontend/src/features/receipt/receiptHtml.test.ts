import { describe, expect, it } from 'vitest';
import { buildReceiptHtml, escapeHtml, type Receipt } from './receiptHtml';

const sampleReceipt: Receipt = {
  storeName: 'Baraka Market',
  storePhone: '+998901234567',
  storeAddress: 'Chilonzor, 5-mavze',
  branchName: 'Asosiy filial',
  receiptNo: '№ 000128',
  createdAt: '2026-12-24T10:30:00.000Z',
  cashier: 'Niginaxon',
  customer: 'Karimov Aziz',
  lines: [
    { name: 'Coca-Cola 1,5 l', unit: 'PIECE', quantity: 2, unitPrice: 16000, amount: 32000 },
    { name: 'Olma Gold', unit: 'KG', quantity: 1.5, unitPrice: 12000, amount: 18000 },
  ],
  subtotal: 50000,
  discountAmount: 2000,
  deliveryFee: 0,
  total: 48000,
  payments: [
    { method: 'CASH', amount: 30000 },
    { method: 'DEBT', amount: 18000 },
  ],
  cashReceived: 50000,
  change: 20000,
  customerDebtAfter: 68000,
  footer: 'Xaridingiz uchun rahmat!',
  width: 80,
};

describe('chek HTML generatori (T-38)', () => {
  it('80 mm va 58 mm o\'lchamini to\'g\'ri qo\'yadi', () => {
    expect(buildReceiptHtml(sampleReceipt)).toContain('@page { size: 80mm auto; margin: 0; }');
    expect(buildReceiptHtml({ ...sampleReceipt, width: 58 })).toContain(
      '@page { size: 58mm auto; margin: 0; }',
    );
  });

  it('chegirma, qaytim va qarz qatorlarini chiqaradi', () => {
    const html = buildReceiptHtml(sampleReceipt);
    expect(html).toContain('№ 000128');
    expect(html).toContain('Chegirma');
    expect(html).toContain('Qaytim');
    expect(html).toContain('Jami qarzi');
    expect(html).toContain('68 000 so');
  });

  it('XSS uchun maxsus HTML belgilarini xavfsiz qiladi', () => {
    expect(escapeHtml('<script>alert("x")</script>')).toBe(
      '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;',
    );
    const html = buildReceiptHtml({ ...sampleReceipt, storeName: '<b>Test</b>' });
    expect(html).not.toContain('<b>Test</b>');
    expect(html).toContain('&lt;b&gt;Test&lt;/b&gt;');
  });
});
