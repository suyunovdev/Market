/**
 * Smena X-hisoboti HTML generatori va chop etish (T-64).
 * Shartnoma: docs/api.md 3-bo'lim (`ShiftReport`) va T-60 (PR #101).
 * React'da `dangerouslySetInnerHTML` ishlatilmaydi — faqat yashirin `iframe` + `srcdoc`.
 */
import { formatDateTime, formatMoney } from '@/lib/format';

export interface ShiftReport {
  shift: {
    id: number;
    branch: { id: number; name: string };
    cashier: { id: number; fullName: string };
    status: 'OPEN' | 'CLOSED';
    openedAt: string;
    openingCash: number;
    closedAt: string | null;
    expectedCash: number | null;
    closingCash: number | null;
    difference: number | null;
    note: string | null;
  };
  sales: {
    count: number;
    total: number;
    cash: number;
    card: number;
    transfer: number;
    debt: number;
    discounts: number;
  };
  returns: { count: number; cash: number; card: number; transfer: number; debt: number };
  customerPayments: { cash: number; card: number; transfer: number };
  expensesCash: number;
  supplierPaymentsCash: number;
  expectedCash: number;
}

function escapeHtml(text: string): string {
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

/** `ShiftReport` dan 58 mm yoki 80 mm X-hisobot HTML hujjatini yasaydi. */
export function buildShiftReportHtml(report: ShiftReport, width: 58 | 80 = 80): string {
  const widthMm = width === 58 ? 58 : 80;
  const contentWidthMm = widthMm === 58 ? 48 : 72;

  return `<!doctype html>
<html lang="uz">
<head>
  <meta charset="utf-8" />
  <title>X-hisobot #${report.shift.id}</title>
  <style>
    @page { size: ${widthMm}mm auto; margin: 0; }
    * { box-sizing: border-box; }
    body { margin: 0; padding: 3mm; width: ${contentWidthMm}mm; font-family: monospace; font-size: 11px; color: black; background: white; }
    .center { text-align: center; }
    .title { font-size: 14px; font-weight: bold; }
    .sep { border-top: 1px dashed black; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; gap: 6px; margin: 2px 0; }
    .bold { font-weight: bold; }
    .total { font-size: 13px; }
  </style>
</head>
<body>
  <div class="center">
    <div class="title">SMENA HISOBOTI (X)</div>
    <div>${escapeHtml(report.shift.branch.name)}</div>
  </div>
  <div class="sep"></div>
  ${rowHtml('Smena:', `#${report.shift.id}`)}
  ${rowHtml('Kassir:', report.shift.cashier.fullName)}
  ${rowHtml('Ochilgan:', formatDateTime(report.shift.openedAt))}
  ${report.shift.closedAt ? rowHtml('Yopilgan:', formatDateTime(report.shift.closedAt)) : ''}
  ${rowHtml("Boshlang'ich naqd", formatMoney(report.shift.openingCash))}
  <div class="sep"></div>
  ${rowHtml(`Sotuv (${report.sales.count} ta)`, formatMoney(report.sales.total), true)}
  ${rowHtml('Naqd', formatMoney(report.sales.cash))}
  ${rowHtml('Karta', formatMoney(report.sales.card))}
  ${rowHtml("O'tkazma", formatMoney(report.sales.transfer))}
  ${rowHtml('Qarzga', formatMoney(report.sales.debt))}
  ${rowHtml('Chegirmalar', formatMoney(report.sales.discounts))}
  <div class="sep"></div>
  ${rowHtml(`Qaytarish (${report.returns.count} ta)`, formatMoney(report.returns.cash + report.returns.card + report.returns.transfer + report.returns.debt), true)}
  ${rowHtml('Naqd qaytgan', formatMoney(report.returns.cash))}
  ${rowHtml("Qarz to'lovi (naqd)", formatMoney(report.customerPayments.cash))}
  ${rowHtml('Naqd xarajat', formatMoney(report.expensesCash))}
  ${rowHtml('Yetkazib beruvchiga (naqd)', formatMoney(report.supplierPaymentsCash))}
  <div class="sep"></div>
  <div class="row bold total"><span>KUTILGAN NAQD</span><span>${escapeHtml(formatMoney(report.expectedCash))}</span></div>
  ${report.shift.closingCash !== null ? rowHtml('Sanalgan naqd', formatMoney(report.shift.closingCash)) : ''}
  ${report.shift.difference !== null ? rowHtml('Farq', formatMoney(report.shift.difference), true) : ''}
</body>
</html>`;
}

/** X-hisobotni yashirin `iframe` orqali chop etadi. */
export function printShiftReport(report: ShiftReport, width: 58 | 80 = 80): void {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.style.position = 'fixed';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';

  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => iframe.remove(), 1000);
    }
  };

  iframe.srcdoc = buildShiftReportHtml(report, width);
  document.body.appendChild(iframe);
}
