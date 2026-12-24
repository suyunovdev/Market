import { Injectable } from '@nestjs/common';
import type { BranchRecord, StoreRecord, StoreSettingsRepository } from './store.types.js';

/**
 * Kontrakt rejim uchun xotiradagi do'kon-ajratilgan ombor.
 * `GET` so'rovi ichida hech qachon yozuv yaratilmaydi.
 */
@Injectable()
export class InMemoryStoreRepository implements StoreSettingsRepository {
  private nextBranchId = 2;
  private readonly stores = new Map<number, StoreRecord>([
    [
      1,
      {
        id: 1,
        name: 'Namuna do\'kon',
        slug: 'namuna-dokon',
        phone: null,
        address: null,
        allowNegativeStock: false,
        cashierMaxDiscountPercent: 5,
        receiptWidth: 80,
        receiptFooter: 'Xaridingiz uchun rahmat!',
        onlineOrdersEnabled: false,
        onlineBranchId: null,
        deliveryEnabled: false,
        deliveryFee: 0,
        minOrderAmount: 0,
      },
    ],
  ]);

  private readonly branches: BranchRecord[] = [
    { id: 1, storeId: 1, name: 'Asosiy filial', address: null, phone: null, isActive: true },
  ];

  registerStore(store: StoreRecord): void {
    this.stores.set(store.id, { ...store });
  }

  async listBranches(storeId: number, includeInactive: boolean): Promise<BranchRecord[]> {
    return this.branches
      .filter((b) => b.storeId === storeId && (includeInactive || b.isActive))
      .map((b) => ({ ...b }));
  }

  async findBranchById(storeId: number, branchId: number): Promise<BranchRecord | null> {
    const found = this.branches.find((b) => b.storeId === storeId && b.id === branchId);
    return found ? { ...found } : null;
  }

  async findBranchByName(storeId: number, name: string): Promise<BranchRecord | null> {
    const norm = name.trim().toLowerCase();
    const found = this.branches.find(
      (b) => b.storeId === storeId && b.name.trim().toLowerCase() === norm,
    );
    return found ? { ...found } : null;
  }

  async createBranch(
    storeId: number,
    data: { name: string; address: string | null; phone: string | null },
  ): Promise<BranchRecord> {
    const branch: BranchRecord = {
      id: this.nextBranchId++,
      storeId,
      name: data.name,
      address: data.address,
      phone: data.phone,
      isActive: true,
    };
    this.branches.push(branch);
    return { ...branch };
  }

  async updateBranch(
    storeId: number,
    branchId: number,
    patch: Partial<Pick<BranchRecord, 'name' | 'address' | 'phone' | 'isActive'>>,
  ): Promise<BranchRecord | null> {
    const target = this.branches.find((b) => b.storeId === storeId && b.id === branchId);
    if (!target) return null;
    Object.assign(target, patch);
    return { ...target };
  }

  async countActiveBranches(storeId: number): Promise<number> {
    return this.branches.filter((b) => b.storeId === storeId && b.isActive).length;
  }

  async findStoreById(storeId: number): Promise<StoreRecord | null> {
    const found = this.stores.get(storeId);
    return found ? { ...found } : null;
  }

  async findStoreBySlugGlobal(slug: string): Promise<StoreRecord | null> {
    const norm = slug.trim().toLowerCase();
    for (const store of this.stores.values()) {
      if (store.slug.toLowerCase() === norm) return { ...store };
    }
    return null;
  }

  async updateStore(
    storeId: number,
    patch: Partial<Omit<StoreRecord, 'id'>>,
  ): Promise<StoreRecord | null> {
    const target = this.stores.get(storeId);
    if (!target) return null;
    Object.assign(target, patch);
    return { ...target };
  }
}
