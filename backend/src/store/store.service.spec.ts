import { describe, it, expect, beforeEach, vi } from 'vitest';
import { ConfigService } from '@nestjs/config';
import { Role } from '../generated/prisma/client.js';
import { AuditService } from '../audit/audit.service.js';
import { ErrorCode } from '../common/errors.js';
import { StoreService } from './store.service.js';
import { InMemoryStoreRepository } from './store.store.js';
import type { StoreUserContext } from './store.types.js';

describe('StoreService (T-17)', () => {
  let repo: InMemoryStoreRepository;
  let auditMock: { log: ReturnType<typeof vi.fn> };
  let service: StoreService;

  const ownerA: StoreUserContext = { id: 1, fullName: 'Ega A', role: Role.OWNER, storeId: 1 };
  const cashierA: StoreUserContext = {
    id: 2,
    fullName: 'Kassir A',
    role: Role.CASHIER,
    storeId: 1,
    branchId: 1,
  };
  const ownerB: StoreUserContext = { id: 10, fullName: 'Ega B', role: Role.OWNER, storeId: 2 };

  beforeEach(() => {
    repo = new InMemoryStoreRepository();
    repo.registerStore({
      id: 2,
      name: 'Ikkinchi do\'kon',
      slug: 'ikkinchi-dokon',
      phone: null,
      address: null,
      allowNegativeStock: false,
      cashierMaxDiscountPercent: 5,
      receiptWidth: 80,
      receiptFooter: null,
      onlineOrdersEnabled: false,
      onlineBranchId: null,
      deliveryEnabled: false,
      deliveryFee: 0,
      minOrderAmount: 0,
    });
    auditMock = { log: vi.fn().mockResolvedValue(undefined) };
    const configService = {
      get: (key: string) => {
        if (key === 'APP_URL') return 'https://market.example.uz';
        if (key === 'TELEGRAM_BOT_USERNAME') return 'market_bot';
        return undefined;
      },
    } as unknown as ConfigService;

    service = new StoreService(repo, configService, auditMock as unknown as AuditService);
  });

  it('oxirgi faol filialni nofaol qilib bo\'lmaydi (LAST_BRANCH), ikkinchisi qo\'shilsa mumkin', async () => {
    await expect(service.updateBranch(ownerA, 1, { isActive: false })).rejects.toMatchObject({
      code: ErrorCode.LAST_BRANCH,
    });

    const b2 = await service.createBranch(ownerA, { name: 'Yunusobod' });
    const listCashier = await service.listBranches(cashierA);
    expect(listCashier).toHaveLength(1);
    expect(listCashier[0].id).toBe(1);

    const disabled = await service.updateBranch(ownerA, b2.id, { isActive: false });
    expect(disabled.isActive).toBe(false);
  });

  it('slug o\'zgarsa vitrinaUrl va telegramUrl yangilanadi; band slug 409 CONFLICT beradi', async () => {
    const avail = await service.checkSlugAvailable(ownerA, 'ikkinchi-dokon');
    expect(avail.available).toBe(false);

    await expect(service.updateStore(ownerA, { slug: 'ikkinchi-dokon' })).rejects.toMatchObject({
      code: ErrorCode.CONFLICT,
    });

    const updated = await service.updateStore(ownerA, {
      slug: 'baraka-market',
      cashierMaxDiscountPercent: 10,
      receiptWidth: 58,
    });
    expect(updated.vitrinaUrl).toBe('https://market.example.uz/s/baraka-market');
    expect(updated.telegramUrl).toBe('https://t.me/market_bot?start=s_baraka-market');
    expect(auditMock.log).toHaveBeenCalled();

    // Boshqa do'kon filialini o'zgartirish 404
    await expect(service.updateBranch(ownerB, 1, { name: 'Begona' })).rejects.toMatchObject({
      code: ErrorCode.NOT_FOUND,
    });
  });

  it('onlineOrdersEnabled uchun onlineBranchId majburiy va onlayn filialni nofaol qilib bo\'lmaydi', async () => {
    await expect(
      service.updateStore(ownerA, { onlineOrdersEnabled: true }),
    ).rejects.toMatchObject({ code: ErrorCode.VALIDATION_ERROR });

    const b2 = await service.createBranch(ownerA, { name: 'Chilonzor' });
    await service.updateStore(ownerA, { onlineOrdersEnabled: true, onlineBranchId: b2.id });

    await expect(service.updateBranch(ownerA, b2.id, { isActive: false })).rejects.toMatchObject({
      code: ErrorCode.INVALID_STATUS_TRANSITION,
    });
  });
});
