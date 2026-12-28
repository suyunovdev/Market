import { HttpStatus, Injectable } from '@nestjs/common';
import { AuditService } from '../audit/audit.service.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { paginate, type Paginated } from '../common/dto/pagination.dto.js';
import { calculateExtendedExpiry } from './admin-plan.util.js';
import type {
  AdminStatsDto,
  AdminStoreDetailDto,
  AdminStoreDto,
  AdminStoresQueryDto,
  BlockStoreDto,
  ChangeStorePlanDto,
} from './dto/admin.dto.js';

/**
 * Super-admin servisi (T-43).
 *
 * KONTRAKT HOLATI: barcha endpoint shakllari `docs/api.md` 4.14 bo'yicha tayyor.
 * Xavfsizlik qoidasi: super-admin'ga do'konlarning savdo summasi, mijozlari va
 * tovarlar ro'yxati hech qachon qaytarilmaydi — faqat sonlar va metadata.
 * T-05 (`Store`, `SubscriptionPayment`) va T-11 (`revokeStoreSessions`) merge bo'lgach
 * Prisma so'rovlariga ulanadi (`groupBy` bilan N+1 siz).
 */
@Injectable()
export class AdminService {
  constructor(private readonly auditService: AuditService) {}

  private buildStubStore(): AdminStoreDto {
    return {
      id: 1,
      name: 'Demo Market',
      slug: 'demo-market',
      status: 'ACTIVE',
      blockedReason: null,
      plan: 'STANDARD',
      effectivePlan: 'STANDARD',
      planExpiresAt: '2027-01-28T00:00:00.000Z',
      owner: {
        fullName: 'Demo Ega',
        phone: '+998900000001',
      },
      usage: {
        branches: 2,
        users: 4,
        products: 120,
      },
      salesLast30d: 0,
      lastSaleAt: null,
      createdAt: '2026-12-18T08:00:00.000Z',
    };
  }

  async getStats(): Promise<AdminStatsDto> {
    return {
      storesTotal: 1,
      activeLast7d: 1,
      newLast30d: 1,
      byPlan: {
        FREE: 0,
        STANDARD: 1,
        BUSINESS: 0,
      },
      trialing: 1,
      blocked: 0,
      paymentsLast30d: 0,
    };
  }

  async listStores(query: AdminStoresQueryDto): Promise<Paginated<AdminStoreDto>> {
    const sample = this.buildStubStore();
    const search = query.search?.trim().toLowerCase();
    const matchesSearch =
      !search ||
      sample.name.toLowerCase().includes(search) ||
      sample.slug.toLowerCase().includes(search) ||
      sample.owner.phone.includes(search);
    const matchesPlan = !query.plan || sample.plan === query.plan;
    const matchesStatus = !query.status || sample.status === query.status;

    const items = matchesSearch && matchesPlan && matchesStatus ? [sample] : [];
    return paginate(items, items.length, query);
  }

  async getStore(id: number): Promise<AdminStoreDetailDto> {
    const sample = this.buildStubStore();
    if (id !== sample.id) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, "Do'kon topilmadi");
    }
    return {
      ...sample,
      payments: [],
    };
  }

  async changeStorePlan(
    id: number,
    dto: ChangeStorePlanDto,
    actorId: number,
  ): Promise<AdminStoreDto> {
    const current = await this.getStore(id);
    const currentExpiry = current.planExpiresAt ? new Date(current.planExpiresAt) : null;
    const nextExpiry = calculateExtendedExpiry(currentExpiry, dto.months);

    await this.auditService.log({
      actorId,
      action: 'PLAN_CHANGE',
      entity: 'Store',
      entityId: id,
      summary: `Tarif o'zgartirildi: ${current.plan} -> ${dto.plan} (${dto.months} oy)`,
      before: { plan: current.plan, planExpiresAt: current.planExpiresAt },
      after: { plan: dto.plan, planExpiresAt: nextExpiry.toISOString(), amount: dto.amount },
    });

    return {
      ...current,
      plan: dto.plan,
      effectivePlan: dto.plan,
      planExpiresAt: nextExpiry.toISOString(),
    };
  }

  async blockStore(id: number, dto: BlockStoreDto, actorId: number): Promise<AdminStoreDto> {
    const current = await this.getStore(id);

    // T-11 merge bo'lgach shu yerda `authService.revokeStoreSessions(id)` chaqiriladi.
    await this.auditService.log({
      actorId,
      action: 'STATUS_CHANGE',
      entity: 'Store',
      entityId: id,
      summary: `Do'kon bloklandi: ${dto.reason}`,
      before: { status: current.status },
      after: { status: 'BLOCKED', blockedReason: dto.reason },
    });

    return {
      ...current,
      status: 'BLOCKED',
      blockedReason: dto.reason,
    };
  }

  async unblockStore(id: number, actorId: number): Promise<AdminStoreDto> {
    const current = await this.getStore(id);

    await this.auditService.log({
      actorId,
      action: 'STATUS_CHANGE',
      entity: 'Store',
      entityId: id,
      summary: "Do'kon blokdan chiqarildi",
      before: { status: current.status },
      after: { status: 'ACTIVE', blockedReason: null },
    });

    return {
      ...current,
      status: 'ACTIVE',
      blockedReason: null,
    };
  }
}
