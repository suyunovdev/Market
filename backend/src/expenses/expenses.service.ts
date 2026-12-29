import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Role } from '../generated/prisma/client.js';
import { AuditService } from '../audit/audit.service.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { toTashkentParts } from '../common/time.js';
import {
  CancelExpenseDto,
  CreateExpenseCategoryDto,
  CreateExpenseDto,
  ExpenseCategoryDto,
  ExpenseDto,
  ExpensesListResponseDto,
  ListExpensesQueryDto,
  UpdateExpenseCategoryDto,
} from './dto/index.js';
import {
  EXPENSE_SHIFT_PORT,
  EXPENSE_STORE,
  PaymentMethod,
  resolveExpenseStoreId,
  type ExpenseRecord,
  type ExpenseStore,
  type ExpenseUserContext,
  type ShiftPort,
} from './expenses.types.js';

/** Haqiqiy kalendar sana (`YYYY-MM-DD`) ekanligini tekshiradi (masalan, 2026-02-30 ni rad etadi). */
export function assertValidCalendarDate(dateStr: string, fieldName: string): void {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      `${fieldName} sana formati YYYY-MM-DD bo'lishi kerak`,
    );
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      `${fieldName} noto'g'ri kalendar sanasi: ${dateStr}`,
    );
  }
}

/**
 * T-47: Xarajatlar API (docs/api.md 4.10, docs/arxitektura.md 7.10).
 *
 * Asosiy qoidalar:
 * - Xarajat summasi > 0; `spentAt` standart — bugungi Toshkent kuni (`common/time.ts`).
 * - `method = CASH` va `fromShift = true` bo'lsa — ochiq smena talab qilinadi va `shiftId` bog'lanadi.
 * - `CASHIER` faqat o'z filialidagi ochiq smenasidan naqd (`CASH` + `fromShift: true`) xarajat qo'sha oladi.
 * - Bekor qilingan xarajat jami summalarga (`totals`) va smena kassasiga kirmaydi.
 * - Bekor qilish — faqat `OWNER`, sabab majburiy.
 */
@Injectable()
export class ExpensesService {
  constructor(
    @Inject(EXPENSE_STORE) private readonly store: ExpenseStore,
    @Inject(EXPENSE_SHIFT_PORT) private readonly shiftPort: ShiftPort,
    private readonly auditService: AuditService,
  ) {}

  async listCategories(
    user: ExpenseUserContext,
    includeInactive = false,
  ): Promise<ExpenseCategoryDto[]> {
    const storeId = resolveExpenseStoreId(user);
    const categories = await this.store.listCategories(storeId, includeInactive);
    return categories.map(({ id, name, isActive }) => ({ id, name, isActive }));
  }

  async createCategory(
    user: ExpenseUserContext,
    dto: CreateExpenseCategoryDto,
  ): Promise<ExpenseCategoryDto> {
    const storeId = resolveExpenseStoreId(user);
    const name = dto.name.trim();

    const existing = await this.store.findCategoryByName(storeId, name);
    if (existing) {
      throw new AppException(
        ErrorCode.CONFLICT,
        HttpStatus.CONFLICT,
        `"${name}" nomli xarajat toifasi allaqachon mavjud`,
      );
    }

    const created = await this.store.createCategory(storeId, name);
    await this.auditService.log({
      actorId: user.id,
      action: 'CREATE',
      entity: 'ExpenseCategory',
      entityId: created.id,
      summary: `Xarajat toifasi yaratildi: ${created.name}`,
      after: { id: created.id, name: created.name, isActive: created.isActive },
    });

    return { id: created.id, name: created.name, isActive: created.isActive };
  }

  async updateCategory(
    user: ExpenseUserContext,
    id: number,
    dto: UpdateExpenseCategoryDto,
  ): Promise<ExpenseCategoryDto> {
    const storeId = resolveExpenseStoreId(user);
    const existing = await this.store.findCategoryById(storeId, id);
    if (!existing) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        HttpStatus.NOT_FOUND,
        'Xarajat toifasi topilmadi',
      );
    }

    const trimmedName = dto.name !== undefined ? dto.name.trim() : undefined;
    if (trimmedName !== undefined && trimmedName.toLowerCase() !== existing.name.toLowerCase()) {
      const duplicate = await this.store.findCategoryByName(storeId, trimmedName);
      if (duplicate && duplicate.id !== id) {
        throw new AppException(
          ErrorCode.CONFLICT,
          HttpStatus.CONFLICT,
          `"${trimmedName}" nomli xarajat toifasi allaqachon mavjud`,
        );
      }
    }

    const updated = await this.store.updateCategory(storeId, id, {
      ...(trimmedName !== undefined ? { name: trimmedName } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    });
    if (!updated) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        HttpStatus.NOT_FOUND,
        'Xarajat toifasi topilmadi',
      );
    }

    await this.auditService.log({
      actorId: user.id,
      action: 'UPDATE',
      entity: 'ExpenseCategory',
      entityId: updated.id,
      summary: `Xarajat toifasi yangilandi: ${updated.name}`,
      before: { name: existing.name, isActive: existing.isActive },
      after: { name: updated.name, isActive: updated.isActive },
    });

    return { id: updated.id, name: updated.name, isActive: updated.isActive };
  }

  async listExpenses(
    user: ExpenseUserContext,
    query: ListExpensesQueryDto,
  ): Promise<ExpensesListResponseDto> {
    const storeId = resolveExpenseStoreId(user);

    if (query.from) assertValidCalendarDate(query.from, 'from');
    if (query.to) assertValidCalendarDate(query.to, 'to');
    if (query.from && query.to && query.from > query.to) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Boshlanish sanasi tugash sanasidan katta bo\'lishi mumkin emas',
      );
    }

    const { items, total, totals } = await this.store.listExpenses({
      storeId,
      branchId: query.branchId,
      categoryId: query.categoryId,
      from: query.from,
      to: query.to,
      includeCancelled: Boolean(query.includeCancelled),
      skip: query.skip,
      take: query.take,
    });

    const mapped = await Promise.all(items.map((record) => this.toExpenseDto(storeId, record)));

    return {
      items: mapped,
      total,
      page: query.page,
      pageSize: query.pageSize,
      totals,
    };
  }

  async createExpense(user: ExpenseUserContext, dto: CreateExpenseDto): Promise<ExpenseDto> {
    const storeId = resolveExpenseStoreId(user);

    if (!Number.isInteger(dto.amount) || dto.amount <= 0) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Xarajat summasi 0 dan katta butun so\'m bo\'lishi kerak',
      );
    }

    // Kassir faqat o'z smenasidan naqd xarajat qo'sha oladi (arxitektura.md 7.10)
    if (user.role === Role.CASHIER) {
      if (dto.method !== PaymentMethod.CASH || dto.fromShift !== true) {
        throw new AppException(
          ErrorCode.FORBIDDEN,
          HttpStatus.FORBIDDEN,
          'Kassir faqat o\'z ochiq smenasidan naqd xarajat qo\'sha oladi',
        );
      }
      if (user.branchId !== null && user.branchId !== undefined && user.branchId !== dto.branchId) {
        throw new AppException(
          ErrorCode.BRANCH_FORBIDDEN,
          HttpStatus.FORBIDDEN,
          'Boshqa filial uchun xarajat qo\'shishga ruxsat yo\'q',
        );
      }
    }

    const spentAt = dto.spentAt ?? toTashkentParts(new Date()).date;
    assertValidCalendarDate(spentAt, 'spentAt');

    const branch = await this.store.findBranchById(storeId, dto.branchId);
    if (!branch) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Filial topilmadi');
    }

    const category = await this.store.findCategoryById(storeId, dto.categoryId);
    if (!category) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        HttpStatus.NOT_FOUND,
        'Xarajat toifasi topilmadi',
      );
    }
    if (!category.isActive) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Nofaol toifaga xarajat qo\'shib bo\'lmaydi',
      );
    }

    // Kassadan naqd bo'lsa — ochiq smenaga bog'lanadi
    let shiftId: number | null = null;
    if (dto.fromShift === true && dto.method === PaymentMethod.CASH) {
      const shift = await this.shiftPort.requireOpenShift(user, dto.branchId);
      shiftId = shift.id;
    }

    const note = dto.note !== undefined ? dto.note.trim() || null : null;
    const created = await this.store.createExpense({
      storeId,
      branchId: dto.branchId,
      categoryId: dto.categoryId,
      amount: dto.amount,
      method: dto.method,
      shiftId,
      spentAt,
      note,
      createdById: user.id,
      createdByName: user.fullName,
    });

    await this.auditService.log({
      actorId: user.id,
      action: 'CREATE',
      entity: 'Expense',
      entityId: created.id,
      summary: `Xarajat qo'shildi: ${category.name} — ${created.amount} so'm`,
      after: {
        id: created.id,
        branchId: created.branchId,
        categoryId: created.categoryId,
        amount: created.amount,
        method: created.method,
        shiftId: created.shiftId,
        spentAt: created.spentAt,
      },
    });

    return {
      id: created.id,
      branch,
      category: { id: category.id, name: category.name, isActive: category.isActive },
      amount: created.amount,
      method: created.method,
      shiftId: created.shiftId,
      spentAt: created.spentAt,
      note: created.note,
      createdBy: { id: created.createdById, fullName: created.createdByName },
      cancelledAt: null,
      cancelReason: null,
      createdAt: created.createdAt.toISOString(),
    };
  }

  async cancelExpense(
    user: ExpenseUserContext,
    id: number,
    dto: CancelExpenseDto,
  ): Promise<ExpenseDto> {
    if (user.role !== Role.OWNER) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'Xarajatni faqat do\'kon egasi bekor qila oladi',
      );
    }

    const storeId = resolveExpenseStoreId(user);
    const existing = await this.store.findExpenseById(storeId, id);
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xarajat topilmadi');
    }

    if (existing.cancelledAt !== null) {
      throw new AppException(
        ErrorCode.INVALID_STATUS_TRANSITION,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Bu xarajat allaqachon bekor qilingan',
      );
    }

    const reason = dto.reason.trim();
    if (!reason) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Bekor qilish sababi majburiy',
      );
    }

    const cancelled = await this.store.cancelExpense(storeId, id, reason, new Date());
    if (!cancelled) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xarajat topilmadi');
    }

    await this.auditService.log({
      actorId: user.id,
      action: 'STATUS_CHANGE',
      entity: 'Expense',
      entityId: cancelled.id,
      summary: `Xarajat bekor qilindi: ${reason}`,
      before: { cancelledAt: null, cancelReason: null },
      after: {
        cancelledAt: cancelled.cancelledAt?.toISOString() ?? null,
        cancelReason: cancelled.cancelReason,
      },
    });

    return this.toExpenseDto(storeId, cancelled);
  }

  /**
   * Smena kassasini hisoblash uchun: faqat bekor qilinmagan naqd xarajatlar yig'indisi.
   * Bekor qilingan xarajat smena kassasiga kirmaydi (arxitektura.md 7.5, 7.10).
   */
  async getActiveCashTotalForShift(storeId: number, shiftId: number): Promise<number> {
    return this.store.sumActiveCashExpensesForShift(storeId, shiftId);
  }

  private async toExpenseDto(storeId: number, record: ExpenseRecord): Promise<ExpenseDto> {
    const [branch, category] = await Promise.all([
      this.store.findBranchById(storeId, record.branchId),
      this.store.findCategoryById(storeId, record.categoryId),
    ]);

    return {
      id: record.id,
      branch: branch ?? { id: record.branchId, name: 'Noma\'lum filial' },
      category: category
        ? { id: category.id, name: category.name, isActive: category.isActive }
        : { id: record.categoryId, name: 'Noma\'lum toifa', isActive: false },
      amount: record.amount,
      method: record.method,
      shiftId: record.shiftId,
      spentAt: record.spentAt,
      note: record.note,
      createdBy: { id: record.createdById, fullName: record.createdByName },
      cancelledAt: record.cancelledAt ? record.cancelledAt.toISOString() : null,
      cancelReason: record.cancelReason,
      createdAt: record.createdAt.toISOString(),
    };
  }
}
