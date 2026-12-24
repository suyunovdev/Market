import { describe, it, expect, beforeEach } from 'vitest';
import { Role } from '../generated/prisma/client.js';
import { ErrorCode } from '../common/errors.js';
import { ListCustomersQueryDto } from './dto/customers.dto.js';
import { CustomersService } from './customers.service.js';
import { InMemoryCustomersStore } from './customers.store.js';
import {
  buildCustomersDebtListSql,
  calculateCustomerDebt,
  type CustomerUserContext,
} from './customers.types.js';

function makeQuery(overrides: Partial<ListCustomersQueryDto> = {}): ListCustomersQueryDto {
  return Object.assign(new ListCustomersQueryDto(), overrides);
}

describe('CustomersService (T-28)', () => {
  let store: InMemoryCustomersStore;
  let service: CustomersService;

  const ownerA: CustomerUserContext = { id: 1, fullName: 'Ega A', role: Role.OWNER, storeId: 1 };
  const cashierA: CustomerUserContext = { id: 2, fullName: 'Kassir A', role: Role.CASHIER, storeId: 1 };
  const ownerB: CustomerUserContext = { id: 10, fullName: 'Ega B', role: Role.OWNER, storeId: 2 };

  beforeEach(() => {
    store = new InMemoryCustomersStore();
    service = new CustomersService(store);
  });

  it('qarz formulasi: qarzga sotuv 100 000, to\'lov 30 000, DEBT qaytarish 20 000 -> 50 000', () => {
    expect(
      calculateCustomerDebt({ salesDebt: 100000, payments: 30000, debtReturns: 20000 }),
    ).toBe(50000);
  });

  it('limit chegarasi va kassirning debtLimit cheklovi ishlaydi', async () => {
    await expect(
      service.create(cashierA, { fullName: 'Xato', phone: '901112233', debtLimit: 100000 }),
    ).rejects.toMatchObject({ code: ErrorCode.FORBIDDEN });

    const customer = await service.create(ownerA, {
      fullName: 'Sardor',
      phone: '90 123 45 67',
      debtLimit: 100000,
    });
    store.setDebtMovements(1, customer.id, { salesDebt: 100000, payments: 30000, debtReturns: 20000 });

    expect(await service.getDebt(1, customer.id)).toBe(50000);
    await expect(service.assertCanTakeDebt(1, customer.id, 50000)).resolves.toBeUndefined();
    await expect(service.assertCanTakeDebt(1, customer.id, 50001)).rejects.toMatchObject({
      code: ErrorCode.DEBT_LIMIT_EXCEEDED,
    });
  });

  it('A do\'kondagi qarzli mijoz B do\'kon ro\'yxatida chiqmaydi va SQL da "storeId" = $1 bor', async () => {
    const c = await service.create(ownerA, { fullName: 'A mijoz', phone: '905556677' });
    store.setDebtMovements(1, c.id, { salesDebt: 80000, payments: 0, debtReturns: 0 });

    const listA = await service.findAll(ownerA, makeQuery({ hasDebt: true }));
    expect(listA.items).toHaveLength(1);
    expect(listA.totals.debt).toBe(80000);

    const listB = await service.findAll(ownerB, makeQuery({ hasDebt: true }));
    expect(listB.items).toHaveLength(0);
    expect(listB.totals.debt).toBe(0);

    const sql = buildCustomersDebtListSql(1);
    expect(sql.text).toContain('"storeId" = $1');
    expect(sql.values[0]).toBe(1);
  });
});
