import { Injectable, Logger } from '@nestjs/common';
import type {
  BranchShortRecord,
  ListStaffFilter,
  SessionRevoker,
  StaffRecord,
  UsersStore,
} from './users.types.js';

@Injectable()
export class InMemoryUsersStore implements UsersStore {
  private nextId = 1;
  private readonly users: StaffRecord[] = [];
  private readonly branches: BranchShortRecord[] = [
    { id: 1, storeId: 1, name: 'Asosiy filial', isActive: true },
  ];

  registerBranch(branch: BranchShortRecord): void {
    if (!this.branches.some((b) => b.storeId === branch.storeId && b.id === branch.id)) {
      this.branches.push(branch);
    }
  }

  async list(filter: ListStaffFilter): Promise<{ items: StaffRecord[]; total: number }> {
    const search = filter.search?.trim().toLowerCase();
    const matched = this.users.filter((u) => {
      if (u.storeId !== filter.storeId) return false;
      if (filter.role !== undefined && u.role !== filter.role) return false;
      if (filter.branchId !== undefined && u.branchId !== filter.branchId) return false;
      if (filter.isActive !== undefined && u.isActive !== filter.isActive) return false;
      if (search) {
        return u.fullName.toLowerCase().includes(search) || u.phone.toLowerCase().includes(search);
      }
      return true;
    });
    matched.sort((a, b) => b.id - a.id);
    const items = matched.slice(filter.skip, filter.skip + filter.take).map((u) => ({ ...u }));
    return { items, total: matched.length };
  }

  async findById(storeId: number, id: number): Promise<StaffRecord | null> {
    const found = this.users.find((u) => u.storeId === storeId && u.id === id);
    return found ? { ...found } : null;
  }

  async findByPhoneGlobal(phone: string): Promise<StaffRecord | null> {
    const found = this.users.find((u) => u.phone === phone);
    return found ? { ...found } : null;
  }

  async findBranchById(storeId: number, branchId: number): Promise<BranchShortRecord | null> {
    const found = this.branches.find((b) => b.storeId === storeId && b.id === branchId);
    return found ? { ...found } : null;
  }

  async create(data: Omit<StaffRecord, 'id' | 'lastLoginAt' | 'createdAt'>): Promise<StaffRecord> {
    const record: StaffRecord = {
      ...data,
      id: this.nextId++,
      lastLoginAt: null,
      createdAt: new Date(),
    };
    this.users.push(record);
    return { ...record };
  }

  async update(
    storeId: number,
    id: number,
    patch: Partial<
      Pick<
        StaffRecord,
        'fullName' | 'role' | 'branchId' | 'isActive' | 'mustChangePassword' | 'passwordHash'
      >
    >,
  ): Promise<StaffRecord | null> {
    const target = this.users.find((u) => u.storeId === storeId && u.id === id);
    if (!target) return null;
    Object.assign(target, patch);
    return { ...target };
  }
}

@Injectable()
export class StubSessionRevoker implements SessionRevoker {
  private readonly logger = new Logger(StubSessionRevoker.name);

  async revokeAllSessions(userId: number): Promise<void> {
    this.logger.log(`Sessiyalar bekor qilindi (stub): userId=${userId}`);
  }
}
