import { describe, expect, it } from 'vitest';
import {
  calculateReturnLineAmount,
  calculateReturnTotal,
  mapReturnErrorMessage,
  maxReturnableQty,
  type ReturnableSale,
} from './returns';

const sale: ReturnableSale = {
  id: 1,
  number: 128,
  subtotal: 100_000,
  discountAmount: 10_000,
  deliveryFee: 0,
  total: 90_000,
  customer: { id: 10, fullName: 'Karimov Aziz', debt: 50_000 },
  items: [
    {
      id: 1,
      productName: 'Non',
      unit: 'PIECE',
      quantity: 3,
      returnedQty: 1,
      unitPrice: 10_000,
      amount: 30_000,
    },
    {
      id: 2,
      productName: 'Olma',
      unit: 'KG',
      quantity: 2,
      returnedQty: 0,
      unitPrice: 35_000,
      amount: 70_000,
    },
  ],
};

describe('qaytarish hisobi (T-52)', () => {
  it('qaytarish mumkin bo\'lgan qoldiq miqdorni to\'g\'ri topadi', () => {
    expect(maxReturnableQty(sale.items[0])).toBe(2);
    expect(maxReturnableQty({ quantity: 2, returnedQty: 2 })).toBe(0);
    expect(maxReturnableQty({ quantity: 1.5, returnedQty: 0.25 })).toBe(1.25);
  });

  it('chegirma ulushi bilan qator summasini BigInt orqali pastga yaxlitlaydi', () => {
    // 10% chegirmali sotuv: 30 000 dan 1/3 (10 000) -> 9 000
    expect(
      calculateReturnLineAmount({
        itemAmount: 30_000,
        soldQty: 3,
        returnQty: 1,
        saleSubtotal: 100_000,
        saleTotal: 90_000,
        deliveryFee: 0,
      }),
    ).toBe(9_000);

    // Kasrli kg qaytarish: 0.5 kg / 2 kg * 70 000 * 0.9 = 15 750
    expect(
      calculateReturnLineAmount({
        itemAmount: 70_000,
        soldQty: 2,
        returnQty: 0.5,
        saleSubtotal: 100_000,
        saleTotal: 90_000,
        deliveryFee: 0,
      }),
    ).toBe(15_750);
  });

  it('yetkazib berish narxi qaytarish summasiga kirmaydi va qoldiqdan oshmaydi', () => {
    const withDelivery: ReturnableSale = {
      ...sale,
      deliveryFee: 10_000,
      total: 100_000, // 90 000 tovar + 10 000 yetkazish
    };
    expect(calculateReturnTotal(withDelivery, { 1: 99, 2: 2 })).toBe(81_000); // 18 000 + 63 000
  });

  it('RETURN_PERIOD_EXPIRED va boshqa xatolarda tushunarli yo\'riqnoma beradi', () => {
    expect(mapReturnErrorMessage({ response: { data: { code: 'RETURN_PERIOD_EXPIRED' } } })).toBe(
      'Kassir faqat joriy smenadagi sotuvni qaytara oladi. Menejerni chaqiring.',
    );
    expect(mapReturnErrorMessage({ code: 'SHIFT_REQUIRED' })).toContain('smenasini oching');
    expect(mapReturnErrorMessage({ code: 'ERR_NETWORK' })).toBe("Internet yo'q. Qayta urinish.");
  });
});
