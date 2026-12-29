import { Injectable } from '@nestjs/common';
import type {
  CustomerDebtMovements,
  CustomerRecord,
  CustomerStore,
} from './customers.types.js';

const ZERO_MOVEMENTS: CustomerDebtMovements = { salesDebt: 0, debtReturns: 0, payments: 0 };

@Injectable()
export class InMemoryCustomersStore implements CustomerStore {
  private nextId = 1;
  private readonly customers: CustomerRecord[] = [];
  private readonly movements = new Map<string, CustomerDebtMovements>();

  /** Testlar uchun qarz harakatlarini kiritish (sotuv, DEBT qaytarish, to'lov). */
  setDebtMovements(storeId: number, customerId: number, data: CustomerDebtMovements): void {
    this.movements.set(`${storeId}:${customerId}`, { ...data });
  }

  async list(storeId: number): Promise<CustomerRecord[]> {
    return this.customers.filter((c) => c.storeId === storeId).map((c) => ({ ...c }));
  }

  async findById(storeId: number, id: number): Promise<CustomerRecord | null> {
    const found = this.customers.find((c) => c.storeId === storeId && c.id === id);
    return found ? { ...found } : null;
  }

  async findByPhone(storeId: number, phone: string): Promise<CustomerRecord | null> {
    const found = this.customers.find((c) => c.storeId === storeId && c.phone === phone);
    return found ? { ...found } : null;
  }

  async create(data: Omit<CustomerRecord, 'id' | 'createdAt'>): Promise<CustomerRecord> {
    const record: CustomerRecord = { ...data, id: this.nextId++, createdAt: new Date() };
    this.customers.push(record);
    return { ...record };
  }

  async update(
    storeId: number,
    id: number,
    patch: Partial<Pick<CustomerRecord, 'fullName' | 'phone' | 'note' | 'debtLimit' | 'isActive'>>,
  ): Promise<CustomerRecord | null> {
    const target = this.customers.find((c) => c.storeId === storeId && c.id === id);
    if (!target) return null;
    Object.assign(target, patch);
    return { ...target };
  }

  async getDebtMovements(storeId: number, customerId: number): Promise<CustomerDebtMovements> {
    return this.movements.get(`${storeId}:${customerId}`) ?? { ...ZERO_MOVEMENTS };
  }

  async getDebtMovementsBulk(storeId: number): Promise<Map<number, CustomerDebtMovements>> {
    const result = new Map<number, CustomerDebtMovements>();
    const prefix = `${storeId}:`;
    for (const [key, val] of this.movements.entries()) {
      if (key.startsWith(prefix)) {
        result.set(Number(key.slice(prefix.length)), { ...val });
      }
    }
    return result;
  }
}
