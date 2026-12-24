import { describe, it, expect, beforeEach, vi } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import { Role } from '../generated/prisma/client.js';
import { AuditService } from '../audit/audit.service.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { toTashkentParts } from '../common/time.js';
import { ListExpensesQueryDto } from './dto/expense.dto.js';
import { ExpensesService } from './expenses.service.js';
import { InMemoryExpenseStore } from './expenses.store.js';
import { PaymentMethod, type ExpenseUserContext, type ShiftPort } from './expenses.types.js';

function makeQuery(overrides: Partial<ListExpensesQueryDto> = {}): ListExpensesQueryDto {
  return Object.assign(new ListExpensesQueryDto(), overrides);
}

describe('ExpensesService (T-47)', () => {
  let store: InMemoryExpenseStore;
  let requireOpenShiftMock: ReturnType<typeof vi.fn<ShiftPort['requireOpenShift']>>;
  let shiftPort: ShiftPort;
  let auditService: { log: ReturnType<typeof vi.fn> };
  let service: ExpensesService;

  const ownerA: ExpenseUserContext = { id: 1, fullName: 'Ega A', role: Role.OWNER, storeId: 1, branchId: null };
  const managerA: ExpenseUserContext = { id: 2, fullName: 'Menejer A', role: Role.MANAGER, storeId: 1, branchId: null };
  const cashierA: ExpenseUserContext = { id: 3, fullName: 'Kassir A', role: Role.CASHIER, storeId: 1, branchId: 1 };
  const ownerB: ExpenseUserContext = { id: 10, fullName: 'Ega B', role: Role.OWNER, storeId: 2, branchId: null };

  beforeEach(() => {
    store = new InMemoryExpenseStore();
    store.registerBranch(1, { id: 2, name: 'Ikkinchi filial' });
    requireOpenShiftMock = vi.fn<ShiftPort['requireOpenShift']>().mockResolvedValue({
      id: 42,
      branchId: 1,
      cashierId: 3,
    });
    shiftPort = { requireOpenShift: requireOpenShiftMock };
    auditService = { log: vi.fn().mockResolvedValue(undefined) };
    service = new ExpensesService(store, shiftPort, auditService as unknown as AuditService);
  });

  describe('Toifalar (expense-categories)', () => {
    it('ro\'yxatdan o\'tishdagi 5 ta standart toifani qaytaradi', async () => {
      const categories = await service.listCategories(ownerA);
      expect(categories.map((c) => c.name)).toEqual([
        'Ijara',
        'Kommunal',
        'Oylik',
        'Transport',
        'Boshqa',
      ]);
    });

    it('yangi toifa qo\'shadi va takror nomda 409 qaytaradi', async () => {
      const created = await service.createCategory(managerA, { name: 'Reklama' });
      expect(created.name).toBe('Reklama');
      expect(created.isActive).toBe(true);
      expect(auditService.log).toHaveBeenCalledTimes(1);

      await expect(service.createCategory(ownerA, { name: 'reklama' })).rejects.toMatchObject({
        code: ErrorCode.CONFLICT,
      });
    });

    it('boshqa do\'konning toifasini o\'zgartirishga 404 qaytaradi', async () => {
      const catA = await service.createCategory(ownerA, { name: 'Ofis' });
      await expect(
        service.updateCategory(ownerB, catA.id, { name: 'Yangi nom' }),
      ).rejects.toMatchObject({ code: ErrorCode.NOT_FOUND });
    });

    it('nofaol qilingan toifa standart ro\'yxatdan yashiriladi', async () => {
      const cat = await service.createCategory(ownerA, { name: 'Vaqtinchalik' });
      await service.updateCategory(ownerA, cat.id, { isActive: false });

      const activeOnly = await service.listCategories(ownerA, false);
      const withInactive = await service.listCategories(ownerA, true);

      expect(activeOnly.some((c) => c.id === cat.id)).toBe(false);
      expect(withInactive.some((c) => c.id === cat.id)).toBe(true);
    });
  });

  describe('Xarajat qo\'shish (createExpense)', () => {
    it('kassadan naqd xarajat ochiq smenaga bog\'lanadi va standart sana — bugungi Toshkent kuni', async () => {
      const [transport] = (await service.listCategories(ownerA)).filter((c) => c.name === 'Transport');

      const created = await service.createExpense(cashierA, {
        branchId: 1,
        categoryId: transport.id,
        amount: 45000,
        method: PaymentMethod.CASH,
        fromShift: true,
        note: 'Yuk tashish',
      });

      expect(requireOpenShiftMock).toHaveBeenCalledWith(cashierA, 1);
      expect(created.shiftId).toBe(42);
      expect(created.spentAt).toBe(toTashkentParts(new Date()).date);
      expect(created.cancelledAt).toBeNull();
    });

    it('ochiq smena bo\'lmasa SHIFT_REQUIRED (422) xatosini uzatadi', async () => {
      requireOpenShiftMock.mockRejectedValueOnce(
        new AppException(
          ErrorCode.SHIFT_REQUIRED,
          HttpStatus.UNPROCESSABLE_ENTITY,
          'Ochiq smena talab qilinadi',
        ),
      );

      await expect(
        service.createExpense(cashierA, {
          branchId: 1,
          categoryId: 1,
          amount: 20000,
          method: PaymentMethod.CASH,
          fromShift: true,
        }),
      ).rejects.toMatchObject({ code: ErrorCode.SHIFT_REQUIRED });
    });

    it('kassir faqat CASH + fromShift: true xarajat qo\'sha oladi', async () => {
      await expect(
        service.createExpense(cashierA, {
          branchId: 1,
          categoryId: 1,
          amount: 20000,
          method: PaymentMethod.CARD,
          fromShift: true,
        }),
      ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });

      await expect(
        service.createExpense(cashierA, {
          branchId: 1,
          categoryId: 1,
          amount: 20000,
          method: PaymentMethod.CASH,
          fromShift: false,
        }),
      ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });

      await expect(
        service.createExpense(cashierA, {
          branchId: 2,
          categoryId: 1,
          amount: 20000,
          method: PaymentMethod.CASH,
          fromShift: true,
        }),
      ).rejects.toMatchObject({ code: ErrorCode.BRANCH_FORBIDDEN });
    });

    it('kassadan tashqari karta/o\'tkazma xarajati smenaga bog\'lanmaydi', async () => {
      const created = await service.createExpense(ownerA, {
        branchId: 1,
        categoryId: 1,
        amount: 2000000,
        method: PaymentMethod.TRANSFER,
        spentAt: '2027-01-10',
      });

      expect(created.shiftId).toBeNull();
      expect(requireOpenShiftMock).not.toHaveBeenCalled();
    });

    it('noto\'g\'ri kalendar sanasini rad etadi (400)', async () => {
      await expect(
        service.createExpense(ownerA, {
          branchId: 1,
          categoryId: 1,
          amount: 10000,
          method: PaymentMethod.CASH,
          spentAt: '2027-02-30',
        }),
      ).rejects.toMatchObject({ code: ErrorCode.VALIDATION_ERROR });
    });
  });

  describe('Bekor qilish va jami summalar (cancelExpense / listExpenses)', () => {
    it('bekor qilingan xarajat totals va smena kassasiga kirmaydi, includeCancelled=true bo\'lsa ro\'yxatda ko\'rinadi', async () => {
      const categories = await service.listCategories(ownerA);
      const rent = categories.find((c) => c.name === 'Ijara')!;
      const transport = categories.find((c) => c.name === 'Transport')!;

      const e1 = await service.createExpense(ownerA, {
        branchId: 1,
        categoryId: rent.id,
        amount: 1000000,
        method: PaymentMethod.TRANSFER,
        spentAt: '2027-01-15',
      });
      const e2 = await service.createExpense(cashierA, {
        branchId: 1,
        categoryId: transport.id,
        amount: 50000,
        method: PaymentMethod.CASH,
        fromShift: true,
        spentAt: '2027-01-16',
      });
      await service.createExpense(cashierA, {
        branchId: 1,
        categoryId: transport.id,
        amount: 30000,
        method: PaymentMethod.CASH,
        fromShift: true,
        spentAt: '2027-01-16',
      });

      expect(await service.getActiveCashTotalForShift(1, 42)).toBe(80000);

      const cancelled = await service.cancelExpense(ownerA, e2.id, { reason: 'Xato kiritildi' });
      expect(cancelled.cancelledAt).not.toBeNull();
      expect(cancelled.cancelReason).toBe('Xato kiritildi');

      // Smena kassasidan chiqib ketgan bo'lishi kerak
      expect(await service.getActiveCashTotalForShift(1, 42)).toBe(30000);

      const activeList = await service.listExpenses(managerA, makeQuery({ from: '2027-01-01', to: '2027-01-31' }));
      expect(activeList.total).toBe(2);
      expect(activeList.totals.amount).toBe(1030000);
      expect(activeList.totals.byCategory).toEqual([
        { categoryId: rent.id, name: 'Ijara', amount: 1000000 },
        { categoryId: transport.id, name: 'Transport', amount: 30000 },
      ]);

      const withCancelled = await service.listExpenses(
        ownerA,
        makeQuery({ from: '2027-01-01', to: '2027-01-31', includeCancelled: true }),
      );
      expect(withCancelled.total).toBe(3);
      // totals baribir bekor qilingan e2 ni qo'shmaydi
      expect(withCancelled.totals.amount).toBe(1030000);
      expect(withCancelled.items.find((x) => x.id === e1.id)?.cancelledAt).toBeNull();
      expect(withCancelled.items.find((x) => x.id === e2.id)?.cancelReason).toBe('Xato kiritildi');
    });

    it('xarajatni faqat OWNER bekor qila oladi va ikki marta bekor qilish 422 beradi', async () => {
      const exp = await service.createExpense(ownerA, {
        branchId: 1,
        categoryId: 1,
        amount: 100000,
        method: PaymentMethod.CASH,
      });

      await expect(
        service.cancelExpense(managerA, exp.id, { reason: 'Sinov' }),
      ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });

      await expect(
        service.cancelExpense(ownerB, exp.id, { reason: 'Boshqa do\'kon' }),
      ).rejects.toMatchObject({ code: ErrorCode.NOT_FOUND });

      await service.cancelExpense(ownerA, exp.id, { reason: 'Bekor qilindi' });

      await expect(
        service.cancelExpense(ownerA, exp.id, { reason: 'Yana bir bor' }),
      ).rejects.toMatchObject({ code: ErrorCode.INVALID_STATUS_TRANSITION });
    });

    it('from > to bo\'lsa 400 qaytaradi', async () => {
      await expect(
        service.listExpenses(ownerA, makeQuery({ from: '2027-01-20', to: '2027-01-10' })),
      ).rejects.toMatchObject({ code: ErrorCode.VALIDATION_ERROR });
    });
  });
});
