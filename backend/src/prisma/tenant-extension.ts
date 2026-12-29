/**
 * storeId bilan ajratiladigan barcha modellar (arxitektura.md, 6.2 va 10.1).
 * Yangi tenant jadvali qo'shilsa — shu ro'yxatga ham qo'shilishi shart.
 */
export const TENANT_MODELS: ReadonlySet<string> = new Set([
  'Branch',
  'SubscriptionPayment',
  'TelegramLinkCode',
  'StoreCounter',
  'Category',
  'Product',
  'Stock',
  'StockMovement',
  'Supplier',
  'StockReceipt',
  'StockReceiptItem',
  'SupplierPayment',
  'WriteOff',
  'Inventory',
  'InventoryItem',
  'StockTransfer',
  'Shift',
  'Customer',
  'Sale',
  'SaleItem',
  'SaleReturn',
  'SaleReturnItem',
  'CustomerPayment',
  'ExpenseCategory',
  'Expense',
  'Order',
  'OrderItem',
]);

const WHERE_SCOPED_OPERATIONS = new Set([
  'findFirst',
  'findFirstOrThrow',
  'findMany',
  'findUnique',
  'findUniqueOrThrow',
  'count',
  'aggregate',
  'groupBy',
  'update',
  'updateMany',
  'delete',
  'deleteMany',
]);

type UnknownRecord = Record<string, unknown>;

function isRecord(value: unknown): value is UnknownRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function assertMatchingStoreId(
  provided: unknown,
  expectedStoreId: number,
  reason: string,
): void {
  if (provided !== undefined && provided !== expectedStoreId) {
    throw new Error(reason);
  }
}

function scopeWhere(where: unknown, storeId: number): UnknownRecord {
  const existing = isRecord(where) ? where : {};
  assertMatchingStoreId(
    existing.storeId,
    storeId,
    "Boshqa do'kon ma'lumotiga murojaat taqiqlangan",
  );
  return { ...existing, storeId };
}

function scopeCreateData(data: unknown, storeId: number): UnknownRecord {
  const existing = isRecord(data) ? data : {};
  assertMatchingStoreId(
    existing.storeId,
    storeId,
    "Boshqa do'kon uchun yozuv yaratish taqiqlangan",
  );
  return { ...existing, storeId };
}

/**
 * Prisma query extension ichida ishlatiladigan sof tenant filtri.
 * - TENANT_MODELS da bo'lmasa: args o'zgarmaydi.
 * - Kontekstda storeId bo'lmasa: Error("Tenant konteksti yo'q").
 * - O'qish/yangilash/o'chirish: where.storeId = storeId.
 * - Yaratish: data.storeId = storeId (boshqa qiymat berilsa — xato).
 */
export function applyTenantScope(
  model: string,
  operation: string,
  args: unknown,
  storeId: number | null | undefined,
): unknown {
  if (!TENANT_MODELS.has(model)) {
    return args;
  }

  if (storeId === undefined || storeId === null) {
    throw new Error("Tenant konteksti yo'q");
  }

  const nextArgs: UnknownRecord = isRecord(args) ? { ...args } : {};

  if (WHERE_SCOPED_OPERATIONS.has(operation)) {
    nextArgs.where = scopeWhere(nextArgs.where, storeId);
    if ((operation === 'update' || operation === 'updateMany') && isRecord(nextArgs.data)) {
      assertMatchingStoreId(
        nextArgs.data.storeId,
        storeId,
        "Yozuvning storeId qiymatini o'zgartirish taqiqlangan",
      );
    }
    return nextArgs;
  }

  if (operation === 'create') {
    nextArgs.data = scopeCreateData(nextArgs.data, storeId);
    return nextArgs;
  }

  if (operation === 'createMany' || operation === 'createManyAndReturn') {
    const rawData = nextArgs.data;
    if (Array.isArray(rawData)) {
      nextArgs.data = rawData.map((row) => scopeCreateData(row, storeId));
    } else {
      nextArgs.data = scopeCreateData(rawData, storeId);
    }
    return nextArgs;
  }

  if (operation === 'upsert') {
    nextArgs.where = scopeWhere(nextArgs.where, storeId);
    nextArgs.create = scopeCreateData(nextArgs.create, storeId);
    if (isRecord(nextArgs.update)) {
      assertMatchingStoreId(
        nextArgs.update.storeId,
        storeId,
        "Yozuvning storeId qiymatini o'zgartirish taqiqlangan",
      );
    }
    return nextArgs;
  }

  return args;
}

export interface TenantExtensionArgs {
  model: string;
  operation: string;
  args: unknown;
  query: (args: unknown) => Promise<unknown>;
}

/**
 * Prisma `$extends` uchun tayyor query extension konfiguratsiyasi.
 * T-05 (schema.prisma) merge bo'lgach `TenantPrismaService` shu bilan kengaytiriladi.
 */
export function createTenantPrismaExtension(getStoreId: () => number | null | undefined) {
  return {
    name: 'tenant-isolation',
    query: {
      $allModels: {
        $allOperations({ model, operation, args, query }: TenantExtensionArgs) {
          const scopedArgs = applyTenantScope(model, operation, args, getStoreId());
          return query(scopedArgs);
        },
      },
    },
  };
}
