import { Injectable } from '@nestjs/common';
import type {
  BranchShortRecord,
  CreateExpenseInput,
  ExpenseCategoryRecord,
  ExpenseCategoryTotal,
  ExpenseListFilter,
  ExpenseRecord,
  ExpenseStore,
  ExpenseTotals,
  ExpenseUserContext,
  OpenShiftInfo,
  ShiftPort,
} from './expenses.types.js';
import { PaymentMethod } from './expenses.types.js';

/** Ro'yxatdan o'tishda har bir do'konga yaratiladigan 5 ta standart xarajat toifasi (arxitektura.md 6.2). */
export const DEFAULT_EXPENSE_CATEGORIES = [
  'Ijara',
  'Kommunal',
  'Oylik',
  'Transport',
  'Boshqa',
] as const;

/**
 * Kontrakt / lokal rejim uchun xotiradagi do'kon-ajratilgan (multi-tenant) ombor.
 * T-05 (Prisma sxemasi) va T-13 (`TenantPrismaService`) main'ga merge bo'lgach,
 * shu klass o'rniga `PrismaExpenseStore` ulanadi.
 */
@Injectable()
export class InMemoryExpenseStore implements ExpenseStore {
  private nextCategoryId = 1;
  private nextExpenseId = 1;
  private readonly categories: ExpenseCategoryRecord[] = [];
  private readonly expenses: ExpenseRecord[] = [];
  private readonly branches = new Map<number, BranchShortRecord[]>([
    [1, [{ id: 1, name: 'Asosiy filial' }]],
  ]);
  private readonly seededStores = new Set<number>();

  private ensureStoreSeeded(storeId: number): void {
    if (this.seededStores.has(storeId)) return;
    this.seededStores.add(storeId);
    for (const name of DEFAULT_EXPENSE_CATEGORIES) {
      this.categories.push({
        id: this.nextCategoryId++,
        storeId,
        name,
        isActive: true,
      });
    }
    if (!this.branches.has(storeId)) {
      this.branches.set(storeId, [{ id: 1, name: 'Asosiy filial' }]);
    }
  }

  /** Testlar uchun filial qo'shish yordamchisi. */
  registerBranch(storeId: number, branch: BranchShortRecord): void {
    const list = this.branches.get(storeId) ?? [];
    if (!list.some((b) => b.id === branch.id)) {
      list.push(branch);
      this.branches.set(storeId, list);
    }
  }

  async listCategories(storeId: number, includeInactive: boolean): Promise<ExpenseCategoryRecord[]> {
    this.ensureStoreSeeded(storeId);
    return this.categories
      .filter((c) => c.storeId === storeId && (includeInactive || c.isActive))
      .map((c) => ({ ...c }));
  }

  async findCategoryById(storeId: number, id: number): Promise<ExpenseCategoryRecord | null> {
    this.ensureStoreSeeded(storeId);
    const found = this.categories.find((c) => c.storeId === storeId && c.id === id);
    return found ? { ...found } : null;
  }

  async findCategoryByName(storeId: number, name: string): Promise<ExpenseCategoryRecord | null> {
    this.ensureStoreSeeded(storeId);
    const normalized = name.trim().toLowerCase();
    const found = this.categories.find(
      (c) => c.storeId === storeId && c.name.trim().toLowerCase() === normalized,
    );
    return found ? { ...found } : null;
  }

  async createCategory(storeId: number, name: string): Promise<ExpenseCategoryRecord> {
    this.ensureStoreSeeded(storeId);
    const category: ExpenseCategoryRecord = {
      id: this.nextCategoryId++,
      storeId,
      name,
      isActive: true,
    };
    this.categories.push(category);
    return { ...category };
  }

  async updateCategory(
    storeId: number,
    id: number,
    patch: { name?: string; isActive?: boolean },
  ): Promise<ExpenseCategoryRecord | null> {
    this.ensureStoreSeeded(storeId);
    const target = this.categories.find((c) => c.storeId === storeId && c.id === id);
    if (!target) return null;
    if (patch.name !== undefined) target.name = patch.name;
    if (patch.isActive !== undefined) target.isActive = patch.isActive;
    return { ...target };
  }

  async findBranchById(storeId: number, branchId: number): Promise<BranchShortRecord | null> {
    this.ensureStoreSeeded(storeId);
    const list = this.branches.get(storeId) ?? [];
    const found = list.find((b) => b.id === branchId);
    return found ? { ...found } : null;
  }

  async createExpense(input: CreateExpenseInput): Promise<ExpenseRecord> {
    this.ensureStoreSeeded(input.storeId);
    const record: ExpenseRecord = {
      id: this.nextExpenseId++,
      storeId: input.storeId,
      branchId: input.branchId,
      categoryId: input.categoryId,
      amount: input.amount,
      method: input.method,
      shiftId: input.shiftId,
      spentAt: input.spentAt,
      note: input.note,
      createdById: input.createdById,
      createdByName: input.createdByName,
      cancelledAt: null,
      cancelReason: null,
      createdAt: new Date(),
    };
    this.expenses.push(record);
    return { ...record };
  }

  async findExpenseById(storeId: number, id: number): Promise<ExpenseRecord | null> {
    this.ensureStoreSeeded(storeId);
    const found = this.expenses.find((e) => e.storeId === storeId && e.id === id);
    return found ? { ...found } : null;
  }

  async cancelExpense(
    storeId: number,
    id: number,
    reason: string,
    cancelledAt: Date,
  ): Promise<ExpenseRecord | null> {
    this.ensureStoreSeeded(storeId);
    const target = this.expenses.find((e) => e.storeId === storeId && e.id === id);
    if (!target) return null;
    target.cancelledAt = cancelledAt;
    target.cancelReason = reason;
    return { ...target };
  }

  async listExpenses(filter: ExpenseListFilter): Promise<{
    items: ExpenseRecord[];
    total: number;
    totals: ExpenseTotals;
  }> {
    this.ensureStoreSeeded(filter.storeId);

    // Davr va filial/toifa bo'yicha hamma mos yozuvlar (doim shu do'kondan)
    const matched = this.expenses.filter((e) => {
      if (e.storeId !== filter.storeId) return false;
      if (filter.branchId !== undefined && e.branchId !== filter.branchId) return false;
      if (filter.categoryId !== undefined && e.categoryId !== filter.categoryId) return false;
      if (filter.from !== undefined && e.spentAt < filter.from) return false;
      if (filter.to !== undefined && e.spentAt > filter.to) return false;
      return true;
    });

    // Jami summalarga bekor qilingan xarajatlar HECH QACHON kirmaydi (arxitektura.md 7.10)
    const activeMatched = matched.filter((e) => e.cancelledAt === null);
    const categoryTotalsMap = new Map<number, number>();
    let totalAmount = 0;

    for (const exp of activeMatched) {
      totalAmount += exp.amount;
      categoryTotalsMap.set(
        exp.categoryId,
        (categoryTotalsMap.get(exp.categoryId) ?? 0) + exp.amount,
      );
    }

    const byCategory: ExpenseCategoryTotal[] = [];
    for (const [categoryId, amount] of categoryTotalsMap.entries()) {
      const cat = this.categories.find((c) => c.storeId === filter.storeId && c.id === categoryId);
      byCategory.push({
        categoryId,
        name: cat?.name ?? 'Noma\'lum',
        amount,
      });
    }
    byCategory.sort((a, b) => b.amount - a.amount || a.categoryId - b.categoryId);

    // Ro'yxatda bekor qilinganlar faqat includeCancelled=true bo'lganda ko'rinadi
    const visible = (filter.includeCancelled ? matched : activeMatched).sort((a, b) => {
      if (b.spentAt !== a.spentAt) return b.spentAt.localeCompare(a.spentAt);
      return b.id - a.id;
    });

    const items = visible.slice(filter.skip, filter.skip + filter.take).map((e) => ({ ...e }));

    return {
      items,
      total: visible.length,
      totals: {
        amount: totalAmount,
        byCategory,
      },
    };
  }

  async sumActiveCashExpensesForShift(storeId: number, shiftId: number): Promise<number> {
    this.ensureStoreSeeded(storeId);
    return this.expenses
      .filter(
        (e) =>
          e.storeId === storeId &&
          e.shiftId === shiftId &&
          e.method === PaymentMethod.CASH &&
          e.cancelledAt === null,
      )
      .reduce((sum, e) => sum + e.amount, 0);
  }
}

/**
 * T-15 (`ShiftService.requireOpenShift`) main'ga merge bo'lgunga qadar kontrakt stub'i.
 */
@Injectable()
export class StubShiftPort implements ShiftPort {
  async requireOpenShift(user: ExpenseUserContext, branchId: number): Promise<OpenShiftInfo> {
    return {
      id: 1,
      branchId,
      cashierId: user.id,
    };
  }
}
