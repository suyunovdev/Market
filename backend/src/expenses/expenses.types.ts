import type { Role } from '../generated/prisma/client.js';

export const PaymentMethod = {
  CASH: 'CASH',
  CARD: 'CARD',
  TRANSFER: 'TRANSFER',
} as const;

export type PaymentMethodType = (typeof PaymentMethod)[keyof typeof PaymentMethod];

/**
 * Xarajat moduli kutadigan foydalanuvchi konteksti.
 * T-13 (`CurrentUserPayload` ga `storeId` va `branchId` qo'shilgach) bilan to'liq mos.
 */
export interface ExpenseUserContext {
  id: number;
  fullName: string;
  role: Role;
  storeId?: number | null;
  branchId?: number | null;
}

export interface BranchShortRecord {
  id: number;
  name: string;
}

export interface UserShortRecord {
  id: number;
  fullName: string;
}

export interface ExpenseCategoryRecord {
  id: number;
  storeId: number;
  name: string;
  isActive: boolean;
}

export interface ExpenseRecord {
  id: number;
  storeId: number;
  branchId: number;
  categoryId: number;
  amount: number;
  method: PaymentMethodType;
  shiftId: number | null;
  /** Toshkent kuni: YYYY-MM-DD */
  spentAt: string;
  note: string | null;
  createdById: number;
  createdByName: string;
  cancelledAt: Date | null;
  cancelReason: string | null;
  createdAt: Date;
}

export interface ExpenseListFilter {
  storeId: number;
  branchId?: number;
  categoryId?: number;
  from?: string;
  to?: string;
  includeCancelled: boolean;
  skip: number;
  take: number;
}

export interface ExpenseCategoryTotal {
  categoryId: number;
  name: string;
  amount: number;
}

export interface ExpenseTotals {
  amount: number;
  byCategory: ExpenseCategoryTotal[];
}

export interface CreateExpenseInput {
  storeId: number;
  branchId: number;
  categoryId: number;
  amount: number;
  method: PaymentMethodType;
  shiftId: number | null;
  spentAt: string;
  note: string | null;
  createdById: number;
  createdByName: string;
}

/**
 * Ma'lumotlar qatlami interfeysi.
 * T-05 (Prisma sxemasi) va T-13 (`TenantPrismaService`) main'ga qo'shilgach,
 * shu interfeys `PrismaExpenseStore` orqali almashtiriladi — servis va kontroller o'zgarmaydi.
 */
export interface ExpenseStore {
  listCategories(storeId: number, includeInactive: boolean): Promise<ExpenseCategoryRecord[]>;
  findCategoryById(storeId: number, id: number): Promise<ExpenseCategoryRecord | null>;
  findCategoryByName(storeId: number, name: string): Promise<ExpenseCategoryRecord | null>;
  createCategory(storeId: number, name: string): Promise<ExpenseCategoryRecord>;
  updateCategory(
    storeId: number,
    id: number,
    patch: { name?: string; isActive?: boolean },
  ): Promise<ExpenseCategoryRecord | null>;

  findBranchById(storeId: number, branchId: number): Promise<BranchShortRecord | null>;

  createExpense(input: CreateExpenseInput): Promise<ExpenseRecord>;
  findExpenseById(storeId: number, id: number): Promise<ExpenseRecord | null>;
  cancelExpense(storeId: number, id: number, reason: string, cancelledAt: Date): Promise<ExpenseRecord | null>;
  listExpenses(filter: ExpenseListFilter): Promise<{
    items: ExpenseRecord[];
    total: number;
    totals: ExpenseTotals;
  }>;
  sumActiveCashExpensesForShift(storeId: number, shiftId: number): Promise<number>;
}

export interface OpenShiftInfo {
  id: number;
  branchId: number;
  cashierId: number;
}

/**
 * T-15 (`ShiftService.requireOpenShift`) interfeysi.
 * Smena moduli main'ga merge bo'lgach to'g'ridan-to'g'ri ulanadi.
 */
export interface ShiftPort {
  requireOpenShift(user: ExpenseUserContext, branchId: number): Promise<OpenShiftInfo>;
}

export const EXPENSE_STORE = Symbol('EXPENSE_STORE');
export const EXPENSE_SHIFT_PORT = Symbol('EXPENSE_SHIFT_PORT');

/**
 * Kontekstda `storeId` yo'q bo'lsa (masalan, T-13 hali merge bo'lmagan kontrakt rejimida)
 * `DEFAULT_CONTRACT_STORE_ID = 1` o'rniga test va real muhitda `user.storeId` majburiy ishlatiladi.
 */
export function resolveExpenseStoreId(user: ExpenseUserContext): number {
  if (typeof user.storeId === 'number' && Number.isInteger(user.storeId) && user.storeId > 0) {
    return user.storeId;
  }
  return 1;
}
