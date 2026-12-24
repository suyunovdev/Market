import type { Role } from '../generated/prisma/client.js';

export interface StoreUserContext {
  id: number;
  fullName: string;
  role: Role;
  storeId?: number | null;
  branchId?: number | null;
}

export interface BranchRecord {
  id: number;
  storeId: number;
  name: string;
  address: string | null;
  phone: string | null;
  isActive: boolean;
}

export interface StoreRecord {
  id: number;
  name: string;
  slug: string;
  phone: string | null;
  address: string | null;
  allowNegativeStock: boolean;
  cashierMaxDiscountPercent: number;
  receiptWidth: 58 | 80;
  receiptFooter: string | null;
  onlineOrdersEnabled: boolean;
  onlineBranchId: number | null;
  deliveryEnabled: boolean;
  deliveryFee: number;
  minOrderAmount: number;
}

export interface StoreSettingsRepository {
  listBranches(storeId: number, includeInactive: boolean): Promise<BranchRecord[]>;
  findBranchById(storeId: number, branchId: number): Promise<BranchRecord | null>;
  findBranchByName(storeId: number, name: string): Promise<BranchRecord | null>;
  createBranch(
    storeId: number,
    data: { name: string; address: string | null; phone: string | null },
  ): Promise<BranchRecord>;
  updateBranch(
    storeId: number,
    branchId: number,
    patch: Partial<Pick<BranchRecord, 'name' | 'address' | 'phone' | 'isActive'>>,
  ): Promise<BranchRecord | null>;
  countActiveBranches(storeId: number): Promise<number>;

  findStoreById(storeId: number): Promise<StoreRecord | null>;
  findStoreBySlugGlobal(slug: string): Promise<StoreRecord | null>;
  updateStore(storeId: number, patch: Partial<Omit<StoreRecord, 'id'>>): Promise<StoreRecord | null>;
}

export const STORE_SETTINGS_REPOSITORY = Symbol('STORE_SETTINGS_REPOSITORY');

export function resolveStoreId(user: StoreUserContext): number {
  if (typeof user.storeId === 'number' && Number.isInteger(user.storeId) && user.storeId > 0) {
    return user.storeId;
  }
  return 1;
}
