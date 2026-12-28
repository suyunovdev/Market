import { describe, expect, it, vi } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { calculateExtendedExpiry } from './admin-plan.util.js';
import { AdminService } from './admin.service.js';
import { AdminStoresQueryDto } from './dto/admin.dto.js';

describe('calculateExtendedExpiry', () => {
  const now = new Date('2026-12-28T12:00:00.000Z');

  it('eski muddat null bo‘lsa hozirdan boshlab oy qo‘shadi', () => {
    const result = calculateExtendedExpiry(null, 2, now);
    expect(result.toISOString()).toBe('2027-02-28T12:00:00.000Z');
  });

  it('eski muddat o‘tgan bo‘lsa hozirdan boshlab oy qo‘shadi', () => {
    const expired = new Date('2026-12-01T00:00:00.000Z');
    const result = calculateExtendedExpiry(expired, 1, now);
    expect(result.toISOString()).toBe('2027-01-28T12:00:00.000Z');
  });

  it('muddat hali tugamagan bo‘lsa qolgan kunlarni saqlab ustiga qo‘shadi', () => {
    const activeExpiry = new Date('2027-01-15T00:00:00.000Z');
    const result = calculateExtendedExpiry(activeExpiry, 1, now);
    expect(result.toISOString()).toBe('2027-02-15T00:00:00.000Z');
    // Asl Date obyektini o'zgartirmaydi
    expect(activeExpiry.toISOString()).toBe('2027-01-15T00:00:00.000Z');
  });
});

describe('AdminService', () => {
  const makeService = () => {
    const audit = { log: vi.fn().mockResolvedValue(undefined) } as unknown as AuditService;
    return { service: new AdminService(audit), audit };
  };

  it('getStats kontrakt shaklini qaytaradi', async () => {
    const { service } = makeService();
    const stats = await service.getStats();
    expect(stats.byPlan).toEqual({ FREE: 0, STANDARD: 1, BUSINESS: 0 });
    expect(stats.storesTotal).toBe(1);
  });

  it('listStores filtr bo‘yicha ishlaydi va maxfiy maydon qaytarmaydi', async () => {
    const { service } = makeService();
    const query = new AdminStoresQueryDto();
    query.search = 'demo';
    const result = await service.listStores(query);
    expect(result.total).toBe(1);
    const store = result.items[0];
    expect(store).toHaveProperty('salesLast30d');
    expect(store).not.toHaveProperty('revenue');
    expect(store).not.toHaveProperty('customers');
    expect(store).not.toHaveProperty('products');
  });

  it('getStore mavjud bo‘lmagan do‘konda 404 qaytaradi', async () => {
    const { service } = makeService();
    try {
      await service.getStore(999);
      expect.unreachable('Xato tashlanishi kerak edi');
    } catch (err) {
      expect(err).toBeInstanceOf(AppException);
      const appErr = err as AppException;
      expect(appErr.code).toBe(ErrorCode.NOT_FOUND);
      expect(appErr.getStatus()).toBe(HttpStatus.NOT_FOUND);
    }
  });

  it('changeStorePlan tarifni uzaytiradi va auditga yozadi', async () => {
    const { service, audit } = makeService();
    const updated = await service.changeStorePlan(
      1,
      { plan: 'BUSINESS', months: 3, amount: 1_047_000, note: 'Test tolov' },
      7,
    );
    expect(updated.plan).toBe('BUSINESS');
    expect(updated.effectivePlan).toBe('BUSINESS');
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: 7,
        action: 'PLAN_CHANGE',
        entity: 'Store',
        entityId: 1,
      }),
    );
  });

  it('blockStore va unblockStore holatni o‘zgartiradi va auditga yozadi', async () => {
    const { service, audit } = makeService();
    const blocked = await service.blockStore(1, { reason: 'Sinov bloklash' }, 7);
    expect(blocked.status).toBe('BLOCKED');
    expect(blocked.blockedReason).toBe('Sinov bloklash');

    const unblocked = await service.unblockStore(1, 7);
    expect(unblocked.status).toBe('ACTIVE');
    expect(unblocked.blockedReason).toBeNull();
    expect(audit.log).toHaveBeenCalledTimes(2);
  });
});
