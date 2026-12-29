/**
 * T-48: PostgreSQL parametrlashtirilgan SQL so'rovlari (`Prisma.$queryRaw` uchun tayyor).
 *
 * XAVFSIZLIK QOIDASI (arxitektura.md 10.1):
 * Har bir xom SQL so'rovda `"storeId" = $1` qo'lda yozilgan.
 * `fromUtc` va `toUtc` qiymatlari `common/time.ts` (`tashkentDayRange`) orqali hisoblanadi.
 * `sales-daily` va `profit.byDay` — `generate_series` orqali savdosiz kunlarni ham nollar bilan qaytaradi.
 */

export interface ParameterizedSql {
  text: string;
  values: unknown[];
}

export function buildSalesDailySql(
  storeId: number,
  fromDate: string,
  toDate: string,
  fromUtc: Date,
  toUtc: Date,
  branchId?: number,
): ParameterizedSql {
  const hasBranch = branchId !== undefined;
  const branchParam = hasBranch ? ' AND "branchId" = $6' : '';
  const values: unknown[] = hasBranch
    ? [storeId, fromDate, toDate, fromUtc, toUtc, branchId]
    : [storeId, fromDate, toDate, fromUtc, toUtc];

  return {
    text: `
      WITH days AS (
        SELECT generate_series($2::date, $3::date, '1 day'::interval)::date AS day
      ),
      sales_agg AS (
        SELECT
          (timezone('Asia/Tashkent', "createdAt"))::date AS day,
          COUNT(*)::int AS "salesCount",
          COALESCE(SUM("total" - "deliveryFee"), 0)::bigint AS revenue,
          COALESCE(SUM("cashAmount"), 0)::bigint AS cash,
          COALESCE(SUM("cardAmount"), 0)::bigint AS card,
          COALESCE(SUM("transferAmount"), 0)::bigint AS transfer,
          COALESCE(SUM("debtAmount"), 0)::bigint AS debt
        FROM "Sale"
        WHERE "storeId" = $1
          AND "createdAt" >= $4
          AND "createdAt" < $5${branchParam}
        GROUP BY day
      ),
      returns_agg AS (
        SELECT
          (timezone('Asia/Tashkent', "createdAt"))::date AS day,
          COALESCE(SUM("amount"), 0)::bigint AS returns
        FROM "SaleReturn"
        WHERE "storeId" = $1
          AND "createdAt" >= $4
          AND "createdAt" < $5${branchParam}
        GROUP BY day
      )
      SELECT
        to_char(d.day, 'YYYY-MM-DD') AS date,
        COALESCE(s."salesCount", 0)::int AS "salesCount",
        COALESCE(s.revenue, 0)::bigint AS revenue,
        COALESCE(r.returns, 0)::bigint AS returns,
        (COALESCE(s.revenue, 0) - COALESCE(r.returns, 0))::bigint AS net,
        COALESCE(s.cash, 0)::bigint AS cash,
        COALESCE(s.card, 0)::bigint AS card,
        COALESCE(s.transfer, 0)::bigint AS transfer,
        COALESCE(s.debt, 0)::bigint AS debt
      FROM days d
      LEFT JOIN sales_agg s ON s.day = d.day
      LEFT JOIN returns_agg r ON r.day = d.day
      ORDER BY d.day ASC
    `.trim(),
    values,
  };
}

export function buildProfitDailySql(
  storeId: number,
  fromDate: string,
  toDate: string,
  fromUtc: Date,
  toUtc: Date,
  branchId?: number,
): ParameterizedSql {
  const hasBranch = branchId !== undefined;
  const branchParam = hasBranch ? ' AND "branchId" = $6' : '';
  const values: unknown[] = hasBranch
    ? [storeId, fromDate, toDate, fromUtc, toUtc, branchId]
    : [storeId, fromDate, toDate, fromUtc, toUtc];

  return {
    text: `
      WITH days AS (
        SELECT generate_series($2::date, $3::date, '1 day'::interval)::date AS day
      ),
      sales_rev AS (
        SELECT
          (timezone('Asia/Tashkent', "createdAt"))::date AS day,
          COALESCE(SUM("total" - "deliveryFee"), 0)::bigint AS revenue
        FROM "Sale"
        WHERE "storeId" = $1
          AND "createdAt" >= $4
          AND "createdAt" < $5${branchParam}
        GROUP BY day
      ),
      sales_cost AS (
        SELECT
          (timezone('Asia/Tashkent', s."createdAt"))::date AS day,
          COALESCE(SUM(ROUND(si."costPrice" * si."quantity")), 0)::bigint AS cost
        FROM "SaleItem" si
        INNER JOIN "Sale" s ON s.id = si."saleId" AND s."storeId" = $1
        WHERE si."storeId" = $1
          AND s."createdAt" >= $4
          AND s."createdAt" < $5${hasBranch ? ' AND s."branchId" = $6' : ''}
        GROUP BY day
      ),
      returns_agg AS (
        SELECT
          (timezone('Asia/Tashkent', sr."createdAt"))::date AS day,
          COALESCE(SUM(sr."amount"), 0)::bigint AS returns
        FROM "SaleReturn" sr
        WHERE sr."storeId" = $1
          AND sr."createdAt" >= $4
          AND sr."createdAt" < $5${hasBranch ? ' AND sr."branchId" = $6' : ''}
        GROUP BY day
      ),
      returns_cost AS (
        SELECT
          (timezone('Asia/Tashkent', sr."createdAt"))::date AS day,
          COALESCE(SUM(sri."costAmount"), 0)::bigint AS cost
        FROM "SaleReturnItem" sri
        INNER JOIN "SaleReturn" sr ON sr.id = sri."returnId" AND sr."storeId" = $1
        WHERE sri."storeId" = $1
          AND sr."createdAt" >= $4
          AND sr."createdAt" < $5${hasBranch ? ' AND sr."branchId" = $6' : ''}
        GROUP BY day
      )
      SELECT
        to_char(d.day, 'YYYY-MM-DD') AS date,
        (COALESCE(sr.revenue, 0) - COALESCE(ra.returns, 0))::bigint AS revenue,
        (COALESCE(sc.cost, 0) - COALESCE(rc.cost, 0))::bigint AS "costOfGoods",
        ((COALESCE(sr.revenue, 0) - COALESCE(ra.returns, 0)) - (COALESCE(sc.cost, 0) - COALESCE(rc.cost, 0)))::bigint AS "grossProfit"
      FROM days d
      LEFT JOIN sales_rev sr ON sr.day = d.day
      LEFT JOIN sales_cost sc ON sc.day = d.day
      LEFT JOIN returns_agg ra ON ra.day = d.day
      LEFT JOIN returns_cost rc ON rc.day = d.day
      ORDER BY d.day ASC
    `.trim(),
    values,
  };
}

export function buildTopProductsSql(
  storeId: number,
  fromUtc: Date,
  toUtc: Date,
  sort: 'revenue' | 'quantity',
  limit: number,
  branchId?: number,
): ParameterizedSql {
  const orderBy = sort === 'quantity' ? 'quantity DESC, revenue DESC' : 'revenue DESC, quantity DESC';
  const hasBranch = branchId !== undefined;
  const values: unknown[] = hasBranch
    ? [storeId, fromUtc, toUtc, limit, branchId]
    : [storeId, fromUtc, toUtc, limit];

  return {
    text: `
      WITH sold AS (
        SELECT
          si."productId",
          MAX(si."productName") AS "productName",
          MAX(si."unit") AS unit,
          COALESCE(SUM(si."quantity"), 0)::numeric AS qty,
          COALESCE(SUM(si."amount"), 0)::bigint AS revenue,
          COALESCE(SUM(ROUND(si."costPrice" * si."quantity")), 0)::bigint AS cost
        FROM "SaleItem" si
        INNER JOIN "Sale" s ON s.id = si."saleId" AND s."storeId" = $1
        WHERE si."storeId" = $1
          AND s."createdAt" >= $2
          AND s."createdAt" < $3${hasBranch ? ' AND s."branchId" = $5' : ''}
        GROUP BY si."productId"
      ),
      ret AS (
        SELECT
          si."productId",
          COALESCE(SUM(sri."quantity"), 0)::numeric AS qty,
          COALESCE(SUM(sri."amount"), 0)::bigint AS amount,
          COALESCE(SUM(sri."costAmount"), 0)::bigint AS cost
        FROM "SaleReturnItem" sri
        INNER JOIN "SaleReturn" sr ON sr.id = sri."returnId" AND sr."storeId" = $1
        INNER JOIN "SaleItem" si ON si.id = sri."saleItemId" AND si."storeId" = $1
        WHERE sri."storeId" = $1
          AND sr."createdAt" >= $2
          AND sr."createdAt" < $3${hasBranch ? ' AND sr."branchId" = $5' : ''}
        GROUP BY si."productId"
      )
      SELECT
        sold."productId" AS id,
        sold."productName" AS name,
        sold.unit AS unit,
        (sold.qty - COALESCE(ret.qty, 0))::numeric AS quantity,
        (sold.revenue - COALESCE(ret.amount, 0))::bigint AS revenue,
        ((sold.revenue - COALESCE(ret.amount, 0)) - (sold.cost - COALESCE(ret.cost, 0)))::bigint AS profit
      FROM sold
      LEFT JOIN ret ON ret."productId" = sold."productId"
      ORDER BY ${orderBy}
      LIMIT $4
    `.trim(),
    values,
  };
}

export function buildLowStockSql(storeId: number, branchId?: number): ParameterizedSql {
  const hasBranch = branchId !== undefined;
  return {
    text: `
      SELECT
        p.id AS "productId",
        p.name AS "productName",
        p.unit AS unit,
        b.id AS "branchId",
        b.name AS "branchName",
        st."quantity" AS quantity,
        p."minStock" AS "minStock"
      FROM "Stock" st
      INNER JOIN "Product" p ON p.id = st."productId" AND p."storeId" = $1
      INNER JOIN "Branch" b ON b.id = st."branchId" AND b."storeId" = $1
      WHERE st."storeId" = $1
        AND p."isActive" = true
        AND p."minStock" IS NOT NULL
        AND st."quantity" <= p."minStock"${hasBranch ? ' AND st."branchId" = $2' : ''}
      ORDER BY (st."quantity" - p."minStock") ASC, p.name ASC
    `.trim(),
    values: hasBranch ? [storeId, branchId] : [storeId],
  };
}

export function buildStockValueSql(storeId: number, branchId?: number): ParameterizedSql {
  const hasBranch = branchId !== undefined;
  return {
    text: `
      SELECT
        c.id AS "categoryId",
        c.name AS "categoryName",
        COALESCE(SUM(ROUND(st."quantity" * p."costPrice")), 0)::bigint AS cost,
        COALESCE(SUM(ROUND(st."quantity" * p."salePrice")), 0)::bigint AS retail
      FROM "Stock" st
      INNER JOIN "Product" p ON p.id = st."productId" AND p."storeId" = $1
      LEFT JOIN "Category" c ON c.id = p."categoryId" AND c."storeId" = $1
      WHERE st."storeId" = $1
        AND p."isActive" = true
        AND st."quantity" > 0${hasBranch ? ' AND st."branchId" = $2' : ''}
      GROUP BY c.id, c.name
      ORDER BY cost DESC NULLS LAST
    `.trim(),
    values: hasBranch ? [storeId, branchId] : [storeId],
  };
}

export function buildDebtorsSql(storeId: number): ParameterizedSql {
  return {
    text: `
      WITH sales_debt AS (
        SELECT
          "customerId",
          COALESCE(SUM("debtAmount"), 0)::bigint AS amount,
          MAX("createdAt") AS last_at
        FROM "Sale"
        WHERE "storeId" = $1 AND "customerId" IS NOT NULL AND "debtAmount" > 0
        GROUP BY "customerId"
      ),
      returns_debt AS (
        SELECT
          s."customerId",
          COALESCE(SUM(sr."amount"), 0)::bigint AS amount
        FROM "SaleReturn" sr
        INNER JOIN "Sale" s ON s.id = sr."saleId" AND s."storeId" = $1
        WHERE sr."storeId" = $1 AND sr."refundMethod" = 'DEBT' AND s."customerId" IS NOT NULL
        GROUP BY s."customerId"
      ),
      payments_debt AS (
        SELECT
          "customerId",
          COALESCE(SUM("amount"), 0)::bigint AS amount,
          MAX("createdAt") AS last_at
        FROM "CustomerPayment"
        WHERE "storeId" = $1
        GROUP BY "customerId"
      )
      SELECT
        c.id,
        c."fullName",
        c.phone,
        c."debtLimit",
        (COALESCE(sd.amount, 0) - COALESCE(rd.amount, 0) - COALESCE(pd.amount, 0))::bigint AS debt,
        sd.last_at AS "lastDebtAt",
        pd.last_at AS "lastPaymentAt"
      FROM "Customer" c
      LEFT JOIN sales_debt sd ON sd."customerId" = c.id
      LEFT JOIN returns_debt rd ON rd."customerId" = c.id
      LEFT JOIN payments_debt pd ON pd."customerId" = c.id
      WHERE c."storeId" = $1
        AND (COALESCE(sd.amount, 0) - COALESCE(rd.amount, 0) - COALESCE(pd.amount, 0)) > 0
      ORDER BY debt DESC, c."fullName" ASC
    `.trim(),
    values: [storeId],
  };
}

/** `reports.sql.ts` dagi barcha so'rov generatorlari (xavfsizlik testlari uchun). */
export const REPORT_SQL_BUILDERS = {
  buildSalesDailySql,
  buildProfitDailySql,
  buildTopProductsSql,
  buildLowStockSql,
  buildStockValueSql,
  buildDebtorsSql,
} as const;
