/**
 * T-61: Dashboard uchun parametrlashtirilgan PostgreSQL so'rovlari (`Prisma.$queryRaw`).
 *
 * XAVFSIZLIK QOIDASI (arxitektura.md 10.1):
 * Har bir xom SQL so'rovda `"storeId" = $1` qo'lda yozilgan.
 */

export interface ParameterizedSql {
  text: string;
  values: unknown[];
}

export function buildLowStockCountSql(storeId: number, branchId?: number): ParameterizedSql {
  const hasBranch = branchId !== undefined;
  return {
    text: `
      SELECT COUNT(*)::int AS count
      FROM "Stock" st
      INNER JOIN "Product" p ON p.id = st."productId" AND p."storeId" = $1
      WHERE st."storeId" = $1
        AND p."isActive" = true
        AND p."minStock" IS NOT NULL
        AND st."quantity" <= p."minStock"${hasBranch ? ' AND st."branchId" = $2' : ''}
    `.trim(),
    values: hasBranch ? [storeId, branchId] : [storeId],
  };
}

export function buildCustomersDebtTotalSql(storeId: number): ParameterizedSql {
  return {
    text: `
      WITH sales_debt AS (
        SELECT COALESCE(SUM("debtAmount"), 0)::bigint AS amount
        FROM "Sale"
        WHERE "storeId" = $1 AND "customerId" IS NOT NULL
      ),
      returns_debt AS (
        SELECT COALESCE(SUM("amount"), 0)::bigint AS amount
        FROM "SaleReturn"
        WHERE "storeId" = $1 AND "refundMethod" = 'DEBT'
      ),
      payments_debt AS (
        SELECT COALESCE(SUM("amount"), 0)::bigint AS amount
        FROM "CustomerPayment"
        WHERE "storeId" = $1
      )
      SELECT GREATEST(
        0,
        (SELECT amount FROM sales_debt)
        - (SELECT amount FROM returns_debt)
        - (SELECT amount FROM payments_debt)
      )::bigint AS total
    `.trim(),
    values: [storeId],
  };
}

export function buildSuppliersDebtTotalSql(storeId: number): ParameterizedSql {
  return {
    text: `
      WITH receipts_debt AS (
        SELECT COALESCE(SUM("total"), 0)::bigint AS amount
        FROM "StockReceipt"
        WHERE "storeId" = $1 AND "status" = 'POSTED' AND "supplierId" IS NOT NULL
      ),
      payments_debt AS (
        SELECT COALESCE(SUM("amount"), 0)::bigint AS amount
        FROM "SupplierPayment"
        WHERE "storeId" = $1
      )
      SELECT GREATEST(
        0,
        (SELECT amount FROM receipts_debt)
        - (SELECT amount FROM payments_debt)
      )::bigint AS total
    `.trim(),
    values: [storeId],
  };
}

export function buildPendingOrdersCountSql(storeId: number, branchId?: number): ParameterizedSql {
  const hasBranch = branchId !== undefined;
  return {
    text: `
      SELECT COUNT(*)::int AS count
      FROM "Order"
      WHERE "storeId" = $1
        AND "status" IN ('NEW', 'CONFIRMED', 'READY')${hasBranch ? ' AND "branchId" = $2' : ''}
    `.trim(),
    values: hasBranch ? [storeId, branchId] : [storeId],
  };
}

export function buildOpenShiftsSql(storeId: number, branchId?: number): ParameterizedSql {
  const hasBranch = branchId !== undefined;
  return {
    text: `
      SELECT
        u.id AS "cashierId",
        u."fullName" AS "cashierName",
        b.id AS "branchId",
        b.name AS "branchName",
        sh."openedAt" AS "openedAt"
      FROM "Shift" sh
      INNER JOIN "User" u ON u.id = sh."cashierId"
      INNER JOIN "Branch" b ON b.id = sh."branchId" AND b."storeId" = $1
      WHERE sh."storeId" = $1
        AND sh."status" = 'OPEN'${hasBranch ? ' AND sh."branchId" = $2' : ''}
      ORDER BY sh."openedAt" ASC
    `.trim(),
    values: hasBranch ? [storeId, branchId] : [storeId],
  };
}

export const DASHBOARD_SQL_BUILDERS = {
  buildLowStockCountSql,
  buildCustomersDebtTotalSql,
  buildSuppliersDebtTotalSql,
  buildPendingOrdersCountSql,
  buildOpenShiftsSql,
} as const;
