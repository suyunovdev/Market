/**
 * Sotuvlar tarixi va chek API hook'lari (T-38, TanStack Query).
 * Shartnoma: docs/api.md 4.7 va T-34 (PR #99).
 * Backend T-34 `main`ga merge bo'lgach `fetch*` funksiyalar `api` chaqiruviga almashtiriladi.
 */
import { useQuery } from '@tanstack/react-query';
import type { Receipt } from '@/features/receipt/receiptHtml';

export interface SaleShort {
  id: number;
  number: number;
  source: 'POS' | 'ONLINE';
  cashier: { id: number; fullName: string };
  customer: { id: number; fullName: string } | null;
  itemsCount: number;
  total: number;
  returnedAmount: number;
  createdAt: string;
}

const MOCK_SALES: SaleShort[] = [
  {
    id: 1,
    number: 128,
    source: 'POS',
    cashier: { id: 3, fullName: 'Niginaxon' },
    customer: { id: 10, fullName: 'Karimov Aziz' },
    itemsCount: 2,
    total: 48000,
    returnedAmount: 0,
    createdAt: '2026-12-24T10:30:00.000Z',
  },
  {
    id: 2,
    number: 127,
    source: 'ONLINE',
    cashier: { id: 3, fullName: 'Niginaxon' },
    customer: { id: 11, fullName: 'Yusupova Dilnoza' },
    itemsCount: 4,
    total: 125000,
    returnedAmount: 15000,
    createdAt: '2026-12-24T09:15:00.000Z',
  },
];

const MOCK_RECEIPTS: Record<number, Receipt> = {
  1: {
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
  },
  2: {
    storeName: 'Baraka Market',
    storePhone: '+998901234567',
    storeAddress: 'Chilonzor, 5-mavze',
    branchName: 'Asosiy filial',
    receiptNo: '№ 000127',
    createdAt: '2026-12-24T09:15:00.000Z',
    cashier: 'Niginaxon',
    customer: 'Yusupova Dilnoza',
    lines: [
      { name: 'Guruch Lazer 1kg', unit: 'PIECE', quantity: 2, unitPrice: 24000, amount: 48000 },
      { name: "O'simlik yog'i 1L", unit: 'PIECE', quantity: 2, unitPrice: 26000, amount: 52000 },
      { name: 'Shakar', unit: 'KG', quantity: 1, unitPrice: 15000, amount: 15000 },
    ],
    subtotal: 115000,
    discountAmount: 0,
    deliveryFee: 10000,
    total: 125000,
    payments: [{ method: 'CARD', amount: 125000 }],
    cashReceived: null,
    change: null,
    customerDebtAfter: null,
    footer: 'Xaridingiz uchun rahmat!',
    width: 80,
  },
};

export function useSalesList(searchNumber: string) {
  return useQuery({
    queryKey: ['sales', { number: searchNumber.trim() }],
    queryFn: async () => {
      const q = searchNumber.trim().replace(/[^\d]/g, '');
      const items = q
        ? MOCK_SALES.filter((s) => String(s.number).includes(q))
        : MOCK_SALES;
      return { items, total: items.length };
    },
  });
}

export function useSaleReceipt(saleId: number) {
  return useQuery({
    queryKey: ['sales', saleId, 'receipt'],
    queryFn: async (): Promise<Receipt | null> => MOCK_RECEIPTS[saleId] ?? null,
    enabled: Number.isFinite(saleId) && saleId > 0,
  });
}
