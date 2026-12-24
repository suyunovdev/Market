/**
 * Chek HTML generatori va chop etish (T-38).
 * - 58 mm va 80 mm termal printerlar uchun `@page` sozlamasi.
 * - XSS xavfsizligi: hamma foydalanuvchi matni `escapeHtml` orqali o'tadi.
 * - React ichida `dangerouslySetInnerHTML` ishlatilmaydi — faqat yashirin `iframe` + `srcdoc`.
 * Shartnoma: docs/api.md 3-bo'lim (`Receipt`) va T-34 (PR #99).
 */
import { formatDateTime, formatMoney } from '@/lib/format';

export type ReceiptUnit = 'PIECE' | 'KG' | 'LITER' | 'METER';
export type ReceiptPaymentMethod = 'CASH' | 'CARD' | 'TRANSFER' | 'DEBT';

export interface Receipt {
  storeName: string;
  storePhone: string | null;
  storeAddress: string | null;
  branchName: string;
  receiptNo: string;
  createdAt: string;
  cashier: string;
  customer: string | null;
  lines: { name: string; unit: ReceiptUnit; quantity: number; unitPrice: number; amount: number }[];
  subtotal: number;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  payments: { method: ReceiptPaymentMethod; amount: number }[];
  cashReceived: number | null;
  change: number | null;
  customerDebtAfter: number | null;
  footer: string | null;
  width: 58 | 80;
}

export const PAYMENT_LABEL: Record<ReceiptPaymentMethod, string> = {
  CASH: 'Naqd',
  CARD: 'Karta',
  TRANSFER: "O'tkazma",
  DEBT: 'Qarzga',
};

const UNIT_SHORT: Record<ReceiptUnit, string> = {
  PIECE: 'dona',
  KG: 'kg',
  LITER: 'l',
  METER: 'm',
};

const AUTO_PRINT_KEY = 'market.pos.autoPrintReceipt.v1';

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function rowHtml(label: string, value: string, bold = false): string {
  const cls = bold ? ' class="row bold"' : ' class="row"';
  return `<div${cls}><span>${escapeHtml(label)}</span><span>${escapeHtml(value)}</span></div>`;
}

/** `Receipt` obyektidan 58 mm yoki 80 mm chop etishga tayyor HTML hujjat yasaydi. */
export function buildReceiptHtml(receipt: Receipt): string {
  const widthMm = receipt.width === 58 ? 58 : 80;
  const contentWidthMm = widthMm === 58 ? 48 : 72;

  const linesHtml = receipt.lines
    .map((line) => {
      const qtyText = `${line.quantity} ${UNIT_SHORT[line.unit]} × ${formatMoney(line.unitPrice)}`;
      return `<div class="item">
        <div class="item-name">${escapeHtml(line.name)}</div>
        ${rowHtml(qtyText, formatMoney(line.amount))}
      </div>`;
    })
    .join('');

  const paymentsHtml = receipt.payments
    .map((p) => rowHtml(PAYMENT_LABEL[p.method], formatMoney(p.amount)))
    .join('');

  return `<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8" />
  <title>${escapeHtml(receipt.receiptNo)}</title>
  <style>
    @page { size: ${widthMm}mm auto; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 3mm; width: ${contentWidthMm}mm; font-family: monospace; font-size: 11px; color: black; background: white; }
    .center { text-align: center; }
    .store { font-size: 14px; font-weight: bold; }
    .sep { border-top: 1px dashed black; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; gap: 6px; margin: 2px 0; }
    .bold { font-weight: bold; }
    .total { font-size: 13px; }
    .item { margin: 4px 0; }
    .item-name { font-weight: bold; }
  </style>
</head>
<body>
  <div class="center">
    <div class="store">${escapeHtml(receipt.storeName)}</div>
    <div>${escapeHtml(receipt.branchName)}</div>
    ${receipt.storeAddress ? `<div>${escapeHtml(receipt.storeAddress)}</div>` : ''}
    ${receipt.storePhone ? `<div>Tel: ${escapeHtml(receipt.storePhone)}</div>` : ''}
  </div>
  <div class="sep"></div>
  ${rowHtml('Chek:', receipt.receiptNo, true)}
  ${rowHtml('Sana:', formatDateTime(receipt.createdAt))}
  ${rowHtml('Kassir:', receipt.cashier)}
  ${receipt.customer ? rowHtml('Mijoz:', receipt.customer) : ''}
  <div class="sep"></div>
  ${linesHtml}
  <div class="sep"></div>
  ${rowHtml('Tovar summasi', formatMoney(receipt.subtotal))}
  ${receipt.discountAmount > 0 ? rowHtml('Chegirma', `-${formatMoney(receipt.discountAmount)}`) : ''}
  ${receipt.deliveryFee > 0 ? rowHtml('Yetkazib berish', formatMoney(receipt.deliveryFee)) : ''}
  <div class="row bold total"><span>JAMI</span><span>${escapeHtml(formatMoney(receipt.total))}</span></div>
  <div class="sep"></div>
  ${paymentsHtml}
  ${receipt.cashReceived !== null ? rowHtml('Berilgan naqd', formatMoney(receipt.cashReceived)) : ''}
  ${receipt.change !== null && receipt.change > 0 ? rowHtml('Qaytim', formatMoney(receipt.change), true) : ''}
  ${receipt.customerDebtAfter !== null ? rowHtml('Jami qarzi', formatMoney(receipt.customerDebtAfter), true) : ''}
  ${receipt.footer ? `<div class="sep"></div><div class="center">${escapeHtml(receipt.footer)}</div>` : ''}
</body>
</html>`;
}

/** Chekni yashirin `iframe` orqali chop etadi va keyin `iframe`ni tozalaydi. */
export function printReceipt(receipt: Receipt): void {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';

  const cleanup = () => {
    setTimeout(() => iframe.remove(), 1000);
  };

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      cleanup();
    }
  };

  iframe.srcdoc = buildReceiptHtml(receipt);
  document.body.appendChild(iframe);
}

export function getAutoPrintReceipt(): boolean {
  try {
    return localStorage.getItem(AUTO_PRINT_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setAutoPrintReceipt(enabled: boolean): void {
  try {
    localStorage.setItem(AUTO_PRINT_KEY, String(enabled));
  } catch {
    // localStorage o'chirilgan bo'lsa jim e'tiborsiz qoldiramiz
  }
}
