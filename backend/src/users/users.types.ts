import type { Role } from '../generated/prisma/client.js';

export interface StaffUserContext {
  id: number;
  fullName: string;
  role: Role;
  storeId?: number | null;
  branchId?: number | null;
}

export interface BranchShortRecord {
  id: number;
  storeId: number;
  name: string;
  isActive: boolean;
}

export interface StaffRecord {
  id: number;
  storeId: number;
  fullName: string;
  phone: string;
  passwordHash: string;
  role: Role;
  branchId: number | null;
  isActive: boolean;
  mustChangePassword: boolean;
  lastLoginAt: Date | null;
  createdAt: Date;
}

export interface ListStaffFilter {
  storeId: number;
  search?: string;
  role?: Role;
  branchId?: number;
  isActive?: boolean;
  skip: number;
  take: number;
}

/**
 * Xodimlar ombori interfeysi.
 * T-05 (Prisma sxemasi) va T-13 (`TenantPrismaService`) main'ga qo'shilgach,
 * `PrismaUsersStore` bilan almashtiriladi.
 */
export interface UsersStore {
  list(filter: ListStaffFilter): Promise<{ items: StaffRecord[]; total: number }>;
  findById(storeId: number, id: number): Promise<StaffRecord | null>;
  findByPhoneGlobal(phone: string): Promise<StaffRecord | null>;
  findBranchById(storeId: number, branchId: number): Promise<BranchShortRecord | null>;
  create(data: Omit<StaffRecord, 'id' | 'lastLoginAt' | 'createdAt'>): Promise<StaffRecord>;
  update(
    storeId: number,
    id: number,
    patch: Partial<Pick<StaffRecord, 'fullName' | 'role' | 'branchId' | 'isActive' | 'mustChangePassword' | 'passwordHash'>>,
  ): Promise<StaffRecord | null>;
}

/**
 * T-13 (`AuthService.revokeAllSessions`) interfeysi.
 */
export interface SessionRevoker {
  revokeAllSessions(userId: number): Promise<void>;
}

export const USERS_STORE = Symbol('USERS_STORE');
export const SESSION_REVOKER = Symbol('SESSION_REVOKER');

export function resolveUsersStoreId(user: StaffUserContext): number {
  if (typeof user.storeId === 'number' && Number.isInteger(user.storeId) && user.storeId > 0) {
    return user.storeId;
  }
  return 1;
}
