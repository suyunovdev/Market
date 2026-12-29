import type { Role } from '@/api/auth';

export type DebtLimitMode = 'unlimited' | 'none' | 'custom';

export function debtLimitToMode(debtLimit: number | null): {
  mode: DebtLimitMode;
  amount: number | undefined;
} {
  if (debtLimit === null) return { mode: 'unlimited', amount: undefined };
  if (debtLimit === 0) return { mode: 'none', amount: undefined };
  return { mode: 'custom', amount: debtLimit };
}

export function modeToDebtLimit(mode: DebtLimitMode, amount?: number | null): number | null {
  if (mode === 'unlimited') return null;
  if (mode === 'none') return 0;
  return typeof amount === 'number' && amount >= 0 ? Math.round(amount) : 0;
}

export function canManageDebtLimit(role: Role | undefined): boolean {
  return role === 'OWNER' || role === 'MANAGER';
}

export function buildCustomerPayload<T extends { debtLimit?: number | null }>(
  role: Role | undefined,
  base: Omit<T, 'debtLimit'>,
  debtLimit: number | null,
): Omit<T, 'debtLimit'> & { debtLimit?: number | null } {
  if (!canManageDebtLimit(role)) {
    return { ...base };
  }
  return { ...base, debtLimit };
}
