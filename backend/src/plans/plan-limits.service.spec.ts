import { describe, expect, it } from 'vitest';
import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { PLANS } from './plans.js';
import { PlanLimitsService } from './plan-limits.service.js';

describe('PlanLimitsService', () => {
  const service = new PlanLimitsService();
  const now = new Date('2026-12-28T12:00:00.000Z');

  describe('getEffectivePlan', () => {
    it('FREE tarifini o‘z holicha qaytaradi', () => {
      expect(service.getEffectivePlan({ plan: 'FREE', planExpiresAt: null }, now)).toBe('FREE');
    });

    it('muddat kelajakda bo‘lsa pullik tarifni qaytaradi', () => {
      const expiresAt = new Date('2027-01-10T00:00:00.000Z');
      expect(service.getEffectivePlan({ plan: 'STANDARD', planExpiresAt: expiresAt }, now)).toBe(
        'STANDARD',
      );
    });

    it('muddat o‘tib ketgan bo‘lsa FREE qaytaradi', () => {
      const expiredAt = new Date('2026-12-20T00:00:00.000Z');
      expect(service.getEffectivePlan({ plan: 'BUSINESS', planExpiresAt: expiredAt }, now)).toBe(
        'FREE',
      );
    });

    it('muddat aynan hozirgi vaqtga teng bo‘lsa tarif hali faol', () => {
      expect(service.getEffectivePlan({ plan: 'STANDARD', planExpiresAt: now }, now)).toBe(
        'STANDARD',
      );
    });

    it('muddat null bo‘lsa pullik tarif faol qoladi', () => {
      expect(service.getEffectivePlan({ plan: 'STANDARD', planExpiresAt: null }, now)).toBe(
        'STANDARD',
      );
    });
  });

  describe('listPlans', () => {
    it('3 ta tarifni tartib bilan qaytaradi', () => {
      const list = service.listPlans();
      expect(list.map((p) => p.code)).toEqual(['FREE', 'STANDARD', 'BUSINESS']);
      expect(PLANS.FREE.limits).toEqual({ branches: 1, users: 2, products: 200 });
      expect(PLANS.FREE.features).toEqual({ onlineOrders: false, import: false });
      expect(PLANS.STANDARD.features).toEqual({ onlineOrders: true, import: true });
    });
  });

  describe('assertLimit', () => {
    it('FREE tarifda 199 ta tovarga ruxsat beradi', () => {
      expect(service.canAdd('FREE', 'products', 199)).toBe(true);
      expect(() => service.assertLimit('FREE', 'products', 199)).not.toThrow();
    });

    it('FREE tarifda 200 ta tovarda 422 PLAN_LIMIT_REACHED qaytaradi', () => {
      expect(service.canAdd('FREE', 'products', 200)).toBe(false);
      try {
        service.assertLimit('FREE', 'products', 200);
        expect.unreachable('Xato tashlanishi kerak edi');
      } catch (err) {
        expect(err).toBeInstanceOf(AppException);
        const appErr = err as AppException;
        expect(appErr.getStatus()).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
        expect(appErr.code).toBe(ErrorCode.PLAN_LIMIT_REACHED);
        expect(appErr.details).toEqual({ resource: 'products', limit: 200, plan: 'FREE' });
      }
    });

    it('FREE tarifda 3-xodimga ruxsat bermaydi', () => {
      expect(() => service.assertLimit('FREE', 'users', 2)).toThrow(AppException);
    });
  });

  describe('assertFeatureForPlan', () => {
    it('FREE tarifda onlayn savdo va import yopiq', () => {
      for (const feature of ['onlineOrders', 'import'] as const) {
        try {
          service.assertFeatureForPlan('FREE', feature);
          expect.unreachable('Xato tashlanishi kerak edi');
        } catch (err) {
          expect(err).toBeInstanceOf(AppException);
          const appErr = err as AppException;
          expect(appErr.getStatus()).toBe(HttpStatus.UNPROCESSABLE_ENTITY);
          expect(appErr.code).toBe(ErrorCode.PLAN_FEATURE_UNAVAILABLE);
        }
      }
    });

    it('STANDARD va BUSINESS tariflarda imkoniyatlar ochiq', () => {
      expect(() => service.assertFeatureForPlan('STANDARD', 'onlineOrders')).not.toThrow();
      expect(() => service.assertFeatureForPlan('STANDARD', 'import')).not.toThrow();
      expect(() => service.assertFeatureForPlan('BUSINESS', 'onlineOrders')).not.toThrow();
      expect(() => service.assertFeatureForPlan('BUSINESS', 'import')).not.toThrow();
    });
  });

  describe('getStorePlan', () => {
    it('kontrakt shakliga mos javob qaytaradi', async () => {
      const result = await service.getStorePlan(1);
      expect(result.effectivePlan).toBe('STANDARD');
      expect(result.limits).toEqual(PLANS.STANDARD.limits);
      expect(result.features).toEqual(PLANS.STANDARD.features);
      expect(result.usage).toEqual({ branches: 0, users: 0, products: 0 });
    });
  });
});
