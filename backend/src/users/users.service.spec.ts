import { describe, it, expect, beforeEach, vi } from 'vitest';
import { Role } from '../generated/prisma/client.js';
import { AuditService } from '../audit/audit.service.js';
import { ErrorCode } from '../common/errors.js';
import { UsersService } from './users.service.js';
import { InMemoryUsersStore } from './users.store.js';
import type { StaffUserContext } from './users.types.js';

describe('UsersService (T-16)', () => {
  let store: InMemoryUsersStore;
  let revokeMock: ReturnType<typeof vi.fn<(userId: number) => Promise<void>>>;
  let auditMock: { log: ReturnType<typeof vi.fn> };
  let service: UsersService;

  const ownerA: StaffUserContext = { id: 100, fullName: 'Ega A', role: Role.OWNER, storeId: 1 };
  const managerA: StaffUserContext = { id: 101, fullName: 'Menejer A', role: Role.MANAGER, storeId: 1 };
  const ownerB: StaffUserContext = { id: 200, fullName: 'Ega B', role: Role.OWNER, storeId: 2 };

  beforeEach(() => {
    store = new InMemoryUsersStore();
    store.registerBranch({ id: 1, storeId: 1, name: 'Asosiy filial', isActive: true });
    store.registerBranch({ id: 2, storeId: 2, name: 'Boshqa do\'kon filiali', isActive: true });
    revokeMock = vi.fn<(userId: number) => Promise<void>>().mockResolvedValue(undefined);
    auditMock = { log: vi.fn().mockResolvedValue(undefined) };
    service = new UsersService(
      store,
      { revokeAllSessions: revokeMock },
      auditMock as unknown as AuditService,
    );
  });

  it('ega kassir qo\'shadi, mustChangePassword=true va javobda passwordHash yo\'q', async () => {
    const created = await service.create(ownerA, {
      fullName: 'Aliyev Jasur',
      phone: '90 123 45 67',
      password: 'Password123',
      role: Role.CASHIER,
      branchId: 1,
    });

    expect(created.phone).toBe('+998901234567');
    expect(created.mustChangePassword).toBe(true);
    expect(created).not.toHaveProperty('passwordHash');
    expect(auditMock.log).toHaveBeenCalledTimes(1);

    await expect(
      service.create(ownerA, {
        fullName: 'Dublikat',
        phone: '+998901234567',
        password: 'Password123',
        role: Role.CASHIER,
        branchId: 1,
      }),
    ).rejects.toMatchObject({ code: ErrorCode.PHONE_TAKEN });
  });

  it('OWNER/SUPER_ADMIN yaratib bo\'lmaydi, menejer boshqa menejerni o\'zgartira olmaydi', async () => {
    await expect(
      service.create(ownerA, {
        fullName: 'Xato',
        phone: '901112233',
        password: 'Password123',
        role: Role.OWNER,
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });

    await expect(
      service.create(managerA, {
        fullName: 'Yangi menejer',
        phone: '901112244',
        password: 'Password123',
        role: Role.MANAGER,
      }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });

    const otherManager = await service.create(ownerA, {
      fullName: 'Boshqa menejer',
      phone: '901112255',
      password: 'Password123',
      role: Role.MANAGER,
    });

    await expect(
      service.update(managerA, otherManager.id, { fullName: 'Buzish' }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });
  });

  it('bloklash va parol tiklashda sessiyalar yopiladi; boshqa do\'kon xodimi 404', async () => {
    const cashier = await service.create(ownerA, {
      fullName: 'Kassir',
      phone: '907778899',
      password: 'Password123',
      role: Role.CASHIER,
      branchId: 1,
    });

    await expect(service.findOne(ownerB, cashier.id)).rejects.toMatchObject({
      code: ErrorCode.NOT_FOUND,
    });

    const blocked = await service.block(ownerA, cashier.id);
    expect(blocked.isActive).toBe(false);
    expect(revokeMock).toHaveBeenCalledWith(cashier.id);

    await service.resetPassword(ownerA, cashier.id, { newPassword: 'NewPassword123' });
    expect(revokeMock).toHaveBeenCalledTimes(2);
  });
});
