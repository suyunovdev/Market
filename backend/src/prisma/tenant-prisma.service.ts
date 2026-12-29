import { Injectable } from '@nestjs/common';
import { PrismaService } from './prisma.service.js';
import { TenantContextService } from './tenant-context.service.js';

/**
 * Do'konlarni ajratadigan Prisma servisi (arxitektura.md, 4.1 va 10.1).
 *
 * STUB (T-13, 30.12): `schema.prisma` da tenant jadvallari (T-05) hali yo'qligi uchun
 * `db` hozircha oddiy `PrismaService` ni qaytaradi. T-05 merge bo'lgach bu yerda
 * `createTenantPrismaExtension` orqali `$extends` ulanadi — tashqi interfeys o'zgarmaydi.
 */
@Injectable()
export class TenantPrismaService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tenantContext: TenantContextService,
  ) {}

  get db(): PrismaService {
    return this.prisma;
  }

  /** Cron, bot va ochiq vitrina uchun aniq do'kon kontekstida bajarish. */
  runAs<T>(storeId: number, fn: () => Promise<T>): Promise<T> {
    return this.tenantContext.runAs(storeId, fn);
  }
}
