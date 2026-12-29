/**
 * Smena API hook'lari (T-30, TanStack Query).
 * Shartnoma: docs/api.md 4.7 va T-15 (PR #97).
 * Backend T-15 `main`ga merge bo'lgach `USE_MOCK` olib tashlanib,
 * faqat `api` chaqiruvlari qoladi.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { calculateCashDifference, calculateExpectedCash } from './shiftCash';

export interface Shift {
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
}

const STORAGE_KEY = 'market.pos.mockShift.v1';
export const shiftQueryKey = ['shifts', 'current'] as const;

function readMockShift(): Shift | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Shift;
    return parsed.status === 'OPEN' ? parsed : null;
  } catch {
    return null;
  }
}

function saveMockShift(shift: Shift | null): void {
  try {
    if (shift) localStorage.setItem(STORAGE_KEY, JSON.stringify(shift));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    // localStorage o'chirilgan bo'lsa xotirada qoladi
  }
}

async function fetchCurrentShift(): Promise<Shift | null> {
  return readMockShift();
}

async function openShiftMock(input: {
  openingCash: number;
  cashierName: string;
  branchId: number;
}): Promise<Shift> {
  const existing = readMockShift();
  if (existing) {
    throw Object.assign(new Error('Ochiq smena allaqachon mavjud'), { code: 'SHIFT_ALREADY_OPEN' });
  }
  const shift: Shift = {
    id: Date.now(),
    branch: { id: input.branchId, name: 'Asosiy filial' },
    cashier: { id: 1, fullName: input.cashierName },
    status: 'OPEN',
    openedAt: new Date().toISOString(),
    openingCash: Math.max(0, Math.round(input.openingCash)),
    closedAt: null,
    expectedCash: null,
    closingCash: null,
    difference: null,
    note: null,
  };
  saveMockShift(shift);
  return shift;
}

async function closeShiftMock(input: {
  id: number;
  closingCash: number;
  note?: string;
}): Promise<Shift> {
  const current = readMockShift();
  if (!current || current.id !== input.id) {
    throw Object.assign(new Error('Ochiq smena topilmadi'), { code: 'SHIFT_REQUIRED' });
  }
  // Demo: T-15/T-33 ulangach kutilgan naqd backend'da hisoblanadi
  const expectedCash = calculateExpectedCash({
    openingCash: current.openingCash,
    cashSales: 0,
    cashReturns: 0,
    cashCustomerPayments: 0,
    cashExpenses: 0,
    cashSupplierPayments: 0,
  });
  const closingCash = Math.max(0, Math.round(input.closingCash));
  const closed: Shift = {
    ...current,
    status: 'CLOSED',
    closedAt: new Date().toISOString(),
    expectedCash,
    closingCash,
    difference: calculateCashDifference(closingCash, expectedCash),
    note: input.note?.trim() || null,
  };
  saveMockShift(null);
  return closed;
}

export function useCurrentShift() {
  return useQuery({
    queryKey: shiftQueryKey,
    queryFn: fetchCurrentShift,
  });
}

export function useOpenShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: openShiftMock,
    onSuccess: (shift) => {
      queryClient.setQueryData(shiftQueryKey, shift);
    },
  });
}

export function useCloseShift() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: closeShiftMock,
    onSuccess: () => {
      queryClient.setQueryData(shiftQueryKey, null);
    },
  });
}
