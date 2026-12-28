import { HttpStatus, Injectable } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import {
  FEATURE_LABELS,
  PLAN_LIST,
  PLANS,
  RESOURCE_LABELS,
  type PlanCode,
  type PlanFeature,
  type PlanInfo,
  type PlanLimits,
  type PlanResource,
} from './plans.js';
import type { StorePlanDto } from './dto/plan.dto.js';

export interface StorePlanSnapshot {
  plan: PlanCode;
  planExpiresAt: Date | null;
}

/**
 * Tariflar va limitlar servisi (T-26).
 *
 * KONTRAKT HOLATI: `getEffectivePlan`, `listPlans`, `getPlanInfo`, `assertLimit` va
 * `assertFeatureForPlan` to'liq tayyor. `getUsage` va DB o'qishlari T-05 (Store/Branch/Product)
 * hamda T-13 (`storeId` konteksti) main'ga merge bo'lgandan keyin ulanadi.
 */
@Injectable()
export class PlanLimitsService {
  /**
   * Amaldagi tarifni hisoblaydi (docs/arxitektura.md, 7.2-bo'lim).
   * Agar `planExpiresAt` o'tgan bo'lsa — `FREE` qaytadi.
   */
  getEffectivePlan(store: StorePlanSnapshot, now: Date = new Date()): PlanCode {
    if (store.plan === 'FREE') {
      return 'FREE';
    }
    if (store.planExpiresAt && store.planExpiresAt.getTime() < now.getTime()) {
      return 'FREE';
    }
    return store.plan;
  }

  /**
   * Do'kon sinov muddatidami (muddat kelajakda va pullik tarif).
   * T-05 dan keyin `SubscriptionPayment` mavjudligi ham tekshiriladi.
   */
  isTrialStore(store: StorePlanSnapshot, now: Date = new Date()): boolean {
    if (store.plan === 'FREE' || !store.planExpiresAt) {
      return false;
    }
    return store.planExpiresAt.getTime() >= now.getTime();
  }

  listPlans(): PlanInfo[] {
    return PLAN_LIST;
  }

  getPlanInfo(code: PlanCode): PlanInfo {
    return PLANS[code];
  }

  /** Limitga yetmagan bo'lsa `true` qaytaradi. */
  canAdd(plan: PlanCode, resource: PlanResource, currentCount: number): boolean {
    const limit = PLANS[plan].limits[resource];
    return currentCount < limit;
  }

  /** Limitga yetgan bo'lsa `422 PLAN_LIMIT_REACHED` xatosini tashlaydi. */
  assertLimit(plan: PlanCode, resource: PlanResource, currentCount: number): void {
    const limit = PLANS[plan].limits[resource];
    if (currentCount >= limit) {
      throw new AppException(
        ErrorCode.PLAN_LIMIT_REACHED,
        HttpStatus.UNPROCESSABLE_ENTITY,
        `Tarif limiti tugadi (${RESOURCE_LABELS[resource]}: ${limit} ta). Tarifni oshiring.`,
        { resource, limit, plan },
      );
    }
  }

  /** Imkoniyat tarifda yo'q bo'lsa `422 PLAN_FEATURE_UNAVAILABLE` xatosini tashlaydi. */
  assertFeatureForPlan(plan: PlanCode, feature: PlanFeature): void {
    if (!PLANS[plan].features[feature]) {
      throw new AppException(
        ErrorCode.PLAN_FEATURE_UNAVAILABLE,
        HttpStatus.UNPROCESSABLE_ENTITY,
        `Bu imkoniyat (${FEATURE_LABELS[feature]}) joriy tarifda mavjud emas.`,
        { feature, plan },
      );
    }
  }

  /**
   * Stub: T-05 va T-13 dan keyin bazadan faol filiallar, xodimlar va tovarlar soni olinadi.
   */
  async getUsage(_storeId: number): Promise<PlanLimits> {
    return {
      branches: 0,
      users: 0,
      products: 0,
    };
  }

  /**
   * Kontrakt javobi (`GET /api/store/plan`).
   * T-05 va T-13 dan keyin `Store` yozuvi bazadan o'qiladi.
   */
  async getStorePlan(storeId: number): Promise<StorePlanDto> {
    const snapshot: StorePlanSnapshot = {
      plan: 'STANDARD',
      planExpiresAt: null,
    };
    const effectivePlan = this.getEffectivePlan(snapshot);
    const info = this.getPlanInfo(effectivePlan);
    const usage = await this.getUsage(storeId);

    return {
      plan: snapshot.plan,
      effectivePlan,
      planExpiresAt: snapshot.planExpiresAt ? snapshot.planExpiresAt.toISOString() : null,
      isTrial: this.isTrialStore(snapshot),
      limits: info.limits,
      features: info.features,
      usage,
    };
  }

  /**
   * Interfeys (docs/arxitektura.md, 4.1): `store/`, `users/`, `catalog/` chaqiradi.
   * T-05 dan keyin haqiqiy `Store` va `usage` tekshiriladi.
   */
  async assertCanAdd(storeId: number, resource: PlanResource, _tx?: unknown): Promise<void> {
    const storePlan = await this.getStorePlan(storeId);
    this.assertLimit(storePlan.effectivePlan, resource, storePlan.usage[resource]);
  }

  /**
   * Interfeys (docs/arxitektura.md, 4.1): `store/`, `catalog/`, `orders/` chaqiradi.
   */
  async assertFeature(storeId: number, feature: PlanFeature): Promise<void> {
    const storePlan = await this.getStorePlan(storeId);
    this.assertFeatureForPlan(storePlan.effectivePlan, feature);
  }
}
