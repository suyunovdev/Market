import { describe, it, expect, beforeEach } from 'vitest';
import { Role } from '../generated/prisma/client.js';
import { ErrorCode } from '../common/errors.js';
import {
  buildSuppliersDebtListSql,
  ListSuppliersQueryDto,
  type SupplierUserContext,
} from './dto/suppliers.dto.js';
import { SuppliersService } from './suppliers.service.js';

describe('SuppliersService (T-28)', () => {
  let service: SuppliersService;
  const ownerA: SupplierUserContext = { id: 1, fullName: 'Ega A', role: Role.OWNER, storeId: 1 };
  const ownerB: SupplierUserContext = { id: 10, fullName: 'Ega B', role: Role.OWNER, storeId: 2 };

  beforeEach(() => {
    service = new SuppliersService();
  });

  it('yetkazib beruvchi qarzini formuladan hisoblaydi va do\'konlarni ajratadi', async () => {
    const sup = await service.create(ownerA, { name: 'Coca-Cola', phone: '901112233' });
    service.setDebtMovements(1, sup.id, 500000, 150000);

    const listA = await service.findAll(ownerA, Object.assign(new ListSuppliersQueryDto(), { hasDebt: true }));
    expect(listA.items[0].debt).toBe(350000);
    expect(listA.totals.debt).toBe(350000);

    const listB = await service.findAll(ownerB, new ListSuppliersQueryDto());
    expect(listB.items).toHaveLength(0);

    await expect(service.findOne(ownerB, sup.id)).rejects.toMatchObject({ code: ErrorCode.NOT_FOUND });

    const sql = buildSuppliersDebtListSql(1);
    expect(sql.text).toContain('"storeId" = $1');
  });
});
