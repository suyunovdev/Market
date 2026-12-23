import type {
  ReceiptDto,
  ReceiptLineDto,
  ReceiptPaymentDto,
} from './dto/sale-query.dto.js';

export interface BuildReceiptInput {
  storeName: string;
  storePhone: string | null;
  storeAddress: string | null;
  branchName: string;
  saleNumber: number;
  createdAt: string;
  cashierName: string;
  customerName: string | null;
  lines: ReceiptLineDto[];
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  cashAmount: number;
  cardAmount: number;
  transferAmount: number;
  debtAmount: number;
  cashReceived: number | null;
  customerDebtAfter: number | null;
  footer: string | null;
  width: 58 | 80;
}

/** Chek raqamini 6 xonali ko'rinishga keltiradi: 128 -> "№ 000128". */
export function formatReceiptNo(saleNumber: number): string {
  return `№ ${String(saleNumber).padStart(6, '0')}`;
}

/**
 * Chop etish uchun Receipt obyektini yig'adi (docs/api.md, 3-bo'lim):
 * - nol bo'lmagan to'lov usullarini qo'shadi
 * - naqd qaytimni hisoblaydi (cashReceived - cashAmount)
 * - qarzga sotilganda mijozning umumiy qarzini qo'shadi
 */
export function buildReceipt(input: BuildReceiptInput): ReceiptDto {
  const payments: ReceiptPaymentDto[] = [];
  if (input.cashAmount > 0) payments.push({ method: 'CASH', amount: input.cashAmount });
  if (input.cardAmount > 0) payments.push({ method: 'CARD', amount: input.cardAmount });
  if (input.transferAmount > 0) payments.push({ method: 'TRANSFER', amount: input.transferAmount });
  if (input.debtAmount > 0) payments.push({ method: 'DEBT', amount: input.debtAmount });

  const change =
    input.cashReceived !== null && input.cashReceived >= input.cashAmount
      ? input.cashReceived - input.cashAmount
      : null;

  return {
    storeName: input.storeName,
    storePhone: input.storePhone,
    storeAddress: input.storeAddress,
    branchName: input.branchName,
    receiptNo: formatReceiptNo(input.saleNumber),
    createdAt: input.createdAt,
    cashier: input.cashierName,
    customer: input.customerName,
    lines: input.lines,
    subtotal: input.subtotal,
    discountAmount: input.discountAmount,
    deliveryFee: input.deliveryFee,
    total: input.total,
    payments,
    cashReceived: input.cashReceived,
    change,
    customerDebtAfter: input.debtAmount > 0 ? input.customerDebtAfter : null,
    footer: input.footer,
    width: input.width,
  };
}
