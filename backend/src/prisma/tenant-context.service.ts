import { AsyncLocalStorage } from 'node:async_hooks';
import { Injectable } from '@nestjs/common';
import type { Role } from '../generated/prisma/client.js';

export interface TenantContextData {
  storeId: number | null;
  userId?: number | null;
  role?: Role;
  branchId?: number | null;
}

/**
 * So'rov konteksti (CLS — arxitektura.md, 10.1).
 * Node.js 24 ichidagi AsyncLocalStorage orqali ishlaydi (qo'shimcha kutubxonasiz).
 * Cron, bot va ochiq vitrina uchun `runAs(storeId, fn)` ishlatiladi.
 */
@Injectable()
export class TenantContextService {
  private readonly storage = new AsyncLocalStorage<TenantContextData>();

  run<T>(context: TenantContextData, fn: () => T): T {
    return this.storage.run(context, fn);
  }

  runAs<T>(storeId: number, fn: () => Promise<T>): Promise<T> {
    if (!Number.isInteger(storeId) || storeId <= 0) {
      throw new Error(`Noto'g'ri storeId: ${String(storeId)}`);
    }
    return this.storage.run({ storeId }, fn);
  }

  get(): TenantContextData | undefined {
    return this.storage.getStore();
  }

  getStoreId(): number | null | undefined {
    return this.storage.getStore()?.storeId;
  }

  requireStoreId(): number {
    const storeId = this.getStoreId();
    if (storeId === undefined || storeId === null) {
      throw new Error("Tenant konteksti yo'q");
    }
    return storeId;
  }
}
