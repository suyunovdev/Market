/** docs/arxitektura.md, 6.2 — StoreCounter kalitlari. */
export type CounterKey =
  | 'SALE'
  | 'RETURN'
  | 'RECEIPT'
  | 'WRITE_OFF'
  | 'INVENTORY'
  | 'TRANSFER'
  | 'ORDER';

/** Prisma transaction client uchun minimal xom SQL interfeysi. */
export interface RawQueryExecutor {
  $queryRaw<T = unknown>(query: TemplateStringsArray, ...values: unknown[]): Promise<T>;
}

/**
 * Do'kon ichida ketma-ket hujjat raqamini oladi (arxitektura.md, 7.1).
 * Tranzaksiya ichida chaqiriladi: bitta atomar SQL orqali takrorlanish bo'lmaydi.
 */
export async function nextNumber(
  tx: RawQueryExecutor,
  storeId: number,
  key: CounterKey,
): Promise<number> {
  if (!Number.isInteger(storeId) || storeId <= 0) {
    throw new Error(`Noto'g'ri storeId: ${String(storeId)}`);
  }

  const rows = await tx.$queryRaw<{ value: number }[]>`
    INSERT INTO "StoreCounter" ("storeId", "key", "value")
    VALUES (${storeId}, ${key}, 1)
    ON CONFLICT ("storeId", "key")
    DO UPDATE SET "value" = "StoreCounter"."value" + 1
    RETURNING "value"
  `;

  const value = rows[0]?.value;
  if (typeof value !== 'number') {
    throw new Error(`StoreCounter raqamini olishda xatolik: ${key}`);
  }

  return value;
}
