import type { Role } from '../generated/prisma/client.js';

export interface CustomerUserContext {
  id: number;
  fullName: string;
  role: Role;
  storeId?: number | null;
}

export interface CustomerRecord {
  id: number;
  storeId: number;
  fullName: string;
  phone: string;
  note: string | null;
  debtLimit: number | null;
  isActive: boolean;
  createdAt: Date;
}

export interface CustomerDebtMovements {
  salesDebt: number;
  debtReturns: number;
  payments: number;
}

export interface CustomerStore {
  list(storeId: number): Promise<CustomerRecord[]>;
  findById(storeId: number, id: number): Promise<CustomerRecord | null>;
  findByPhone(storeId: number, phone: string): Promise<CustomerRecord | null>;
  create(data: Omit<CustomerRecord, 'id' | 'createdAt'>): Promise<CustomerRecord>;
  update(
    storeId: number,
    id: number,
    patch: Partial<Pick<CustomerRecord, 'fullName' | 'phone' | 'note' | 'debtLimit' | 'isActive'>>,
  ): Promise<CustomerRecord | null>;
  getDebtMovements(storeId: number, customerId: number): Promise<CustomerDebtMovements>;
  getDebtMovementsBulk(storeId: number): Promise<Map<number, CustomerDebtMovements>>;
}

export const CUSTOMERS_STORE = Symbol('CUSTOMERS_STORE');

/**
 * Qarz formulasi (arxitektura.md 7.8):
 * qarz = Σ Sale.debtAmount - Σ SaleReturn.amount (refundMethod = DEBT) - Σ CustomerPayment.amount
 */
export function calculateCustomerDebt(m: CustomerDebtMovements): number {
  return m.salesDebt - m.debtReturns - m.payments;
}

export function buildCustomersDebtListSql(storeId: number): { text: string; values: unknown[] } {
  return {
    text: `
      WITH sales_debt AS (
        SELECT "customerId", COALESCE(SUM("debtAmount"), 0)::bigint AS amount
        FROM "Sale" WHERE "storeId" = $1 AND "customerId" IS NOT NULL
        GROUP BY "customerId"
      ),
      returns_debt AS (
        SELECT s."customerId", COALESCE(SUM(sr."amount"), 0)::bigint AS amount
        FROM "SaleReturn" sr
        INNER JOIN "Sale" s ON s.id = sr."saleId" AND s."storeId" = $1
        WHERE sr."storeId" = $1 AND sr."refundMethod" = 'DEBT' AND s."customerId" IS NOT NULL
        GROUP BY s."customerId"
      ),
      payments_debt AS (
        SELECT "customerId", COALESCE(SUM("amount"), 0)::bigint AS amount
        FROM "CustomerPayment" WHERE "storeId" = $1
        GROUP BY "customerId"
      )
      SELECT c.*, (COALESCE(sd.amount, 0) - COALESCE(rd.amount, 0) - COALESCE(pd.amount, 0))::bigint AS debt
      FROM "Customer" c
      LEFT JOIN sales_debt sd ON sd."customerId" = c.id
      LEFT JOIN returns_debt rd ON rd."customerId" = c.id
      LEFT JOIN payments_debt pd ON pd."customerId" = c.id
      WHERE c."storeId" = $1
    `.trim(),
    values: [storeId],
  };
}

export function resolveCustomerStoreId(user: CustomerUserContext): number {
  if (typeof user.storeId === 'number' && Number.isInteger(user.storeId) && user.storeId > 0) {
    return user.storeId;
  }
  return 1;
}
