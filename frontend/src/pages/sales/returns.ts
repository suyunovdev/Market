/**
 * Tovar qaytarish hisobi va xato xabarlari (T-52).
 * Formula backend T-46 (PR #100) `return-rules.ts` va arxitektura.md 7.7 bilan
 * 100% bir xil: BigInt bilan pastga yaxlitlash (Float xatosiz).
 */

export type ReturnUnit = 'PIECE' | 'KG' | 'LITER' | 'METER';
export type RefundMethod = 'CASH' | 'CARD' | 'TRANSFER' | 'DEBT';

export interface ReturnableSaleItem {
  id: number;
  productName: string;
  unit: ReturnUnit;
  quantity: number;
  returnedQty: number;
  unitPrice: number;
  amount: number;
}

export interface ReturnableSale {
  id: number;
  number: number;
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  customer: { id: number; fullName: string; debt: number } | null;
  items: ReturnableSaleItem[];
}

export const REFUND_METHOD_LABEL: Record<RefundMethod, string> = {
  CASH: 'Naqd',
  CARD: 'Karta',
  TRANSFER: "O'tkazma",
  DEBT: 'Qarzidan ayirish',
};

export const RETURN_REASON_PRESETS = [
  'Brak / nuqsonli tovar',
  "Muddati o'tgan",
  'Xaridor fikridan qaytdi',
  "Noto'g'ri tovar urilgan",
] as const;

/** Qator bo'yicha yana qaytarish mumkin bo'lgan maksimal miqdor. */
export function maxReturnableQty(item: Pick<ReturnableSaleItem, 'quantity' | 'returnedQty'>): number {
  const remainingMilli = Math.round(item.quantity * 1000) - Math.round(item.returnedQty * 1000);
  return remainingMilli > 0 ? remainingMilli / 1000 : 0;
}

/** Chegirma ulushi bilan qaytarish qator summasi (PR #100 `calculateReturnLineAmount` bilan bir xil). */
export function calculateReturnLineAmount(input: {
  itemAmount: number;
  soldQty: number;
  returnQty: number;
  saleSubtotal: number;
  saleTotal: number;
  deliveryFee: number;
}): number {
  const { itemAmount, soldQty, returnQty, saleSubtotal, saleTotal, deliveryFee } = input;
  if (saleSubtotal <= 0 || soldQty <= 0 || returnQty <= 0) return 0;

  const returnMilli = BigInt(Math.round(returnQty * 1000));
  const soldMilli = BigInt(Math.round(soldQty * 1000));
  const netSaleTotal = BigInt(saleTotal - deliveryFee);
  const numerator = BigInt(itemAmount) * returnMilli * netSaleTotal;
  const denominator = soldMilli * BigInt(saleSubtotal);
  if (numerator <= 0n || denominator <= 0n) return 0;

  return Number(numerator / denominator);
}

/** Tanlangan barcha qatorlar bo'yicha jami qaytariladigan summa. */
export function calculateReturnTotal(
  sale: ReturnableSale,
  quantities: Record<number, number>,
): number {
  const rawSum = sale.items.reduce((sum, item) => {
    const qty = Math.min(quantities[item.id] ?? 0, maxReturnableQty(item));
    return (
      sum +
      calculateReturnLineAmount({
        itemAmount: item.amount,
        soldQty: item.quantity,
        returnQty: qty,
        saleSubtotal: sale.subtotal,
        saleTotal: sale.total,
        deliveryFee: sale.deliveryFee,
      })
    );
  }, 0);
  return Math.min(rawSum, Math.max(0, sale.total - sale.deliveryFee));
}

export function createReturnIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `ret-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

/** TZ T-52 talabidagi aniq yo'naltiruvchi xato xabarlari. */
export function mapReturnErrorMessage(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return "Qaytarishda xatolik yuz berdi. Qayta urinib ko'ring.";
  }
  const err = error as {
    code?: unknown;
    response?: { data?: { code?: unknown; message?: unknown } };
  };
  const code = err.response?.data?.code ?? err.code;
  const serverMsg = err.response?.data?.message;

  if (code === 'RETURN_PERIOD_EXPIRED') {
    return 'Kassir faqat joriy smenadagi sotuvni qaytara oladi. Menejerni chaqiring.';
  }
  if (code === 'RETURN_EXCEEDS_SOLD') {
    return 'Qaytarish miqdori sotilgan miqdordan oshib ketdi.';
  }
  if (code === 'SHIFT_REQUIRED') {
    return 'Naqd pulni qaytarish uchun avval kassa smenasini oching.';
  }
  if (code === 'ERR_NETWORK' || code === 'NETWORK_ERROR') {
    return "Internet yo'q. Qayta urinish.";
  }
  return typeof serverMsg === 'string' && serverMsg
    ? serverMsg
    : "Qaytarishni saqlab bo'lmadi. Qayta urinish.";
}
