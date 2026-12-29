import axios from 'axios';
import type { Role } from '@/api/auth';
import { getErrorMessage } from '@/api/client';
import type { LedgerEntry } from '@/api/ledgers';
import { formatMoney } from '@/lib/format';

export const SHIFT_REQUIRED_MESSAGE = 'Avval kassada smenani oching';

export function createIdempotencyKey(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `pay-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getPaymentErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const code: unknown = error.response?.data?.code;
    if (code === 'SHIFT_REQUIRED') {
      return SHIFT_REQUIRED_MESSAGE;
    }
  }
  return getErrorMessage(error);
}

export function isShiftRequiredError(error: unknown): boolean {
  return axios.isAxiosError(error) && error.response?.data?.code === 'SHIFT_REQUIRED';
}

export function formatSignedAmount(amount: number): string {
  if (amount > 0) return `+${formatMoney(amount)}`;
  if (amount < 0) return `−${formatMoney(Math.abs(amount))}`;
  return formatMoney(0);
}

export function ledgerTypeLabel(type: LedgerEntry['type']): string {
  switch (type) {
    case 'SALE':
      return 'Sotuv';
    case 'RETURN':
      return 'Qaytarish';
    case 'PAYMENT':
      return "To'lov";
    case 'RECEIPT':
      return 'Kirim';
  }
}

export function canPaySupplier(role: Role | undefined): boolean {
  return role === 'OWNER' || role === 'MANAGER';
}
