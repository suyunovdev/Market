export const PLAN_CODES = ['FREE', 'STANDARD', 'BUSINESS'] as const;

export type PlanCode = (typeof PLAN_CODES)[number];

export interface PlanLimits {
  branches: number;
  users: number;
  products: number;
}

export interface PlanFeatures {
  onlineOrders: boolean;
  import: boolean;
}

export type PlanResource = keyof PlanLimits;
export type PlanFeature = keyof PlanFeatures;

export interface PlanInfo {
  code: PlanCode;
  name: string;
  monthlyPrice: number;
  limits: PlanLimits;
  features: PlanFeatures;
}

/**
 * Tariflar va limitlar jadvali (docs/arxitektura.md, 7.2-bo'lim).
 * Barcha tarif cheklovlari shu bitta manbadan olinadi.
 */
export const PLANS: Record<PlanCode, PlanInfo> = {
  FREE: {
    code: 'FREE',
    name: 'Bepul',
    monthlyPrice: 0,
    limits: {
      branches: 1,
      users: 2,
      products: 200,
    },
    features: {
      onlineOrders: false,
      import: false,
    },
  },
  STANDARD: {
    code: 'STANDARD',
    name: 'Standart',
    monthlyPrice: 149_000,
    limits: {
      branches: 2,
      users: 8,
      products: 5_000,
    },
    features: {
      onlineOrders: true,
      import: true,
    },
  },
  BUSINESS: {
    code: 'BUSINESS',
    name: 'Biznes',
    monthlyPrice: 349_000,
    limits: {
      branches: 10,
      users: 50,
      products: 50_000,
    },
    features: {
      onlineOrders: true,
      import: true,
    },
  },
};

export const PLAN_LIST: PlanInfo[] = [PLANS.FREE, PLANS.STANDARD, PLANS.BUSINESS];

export const RESOURCE_LABELS: Record<PlanResource, string> = {
  branches: 'filiallar',
  users: 'faol xodimlar',
  products: 'faol tovarlar',
};

export const FEATURE_LABELS: Record<PlanFeature, string> = {
  onlineOrders: 'onlayn savdo va Telegram buyurtmalar',
  import: 'Excel import',
};
