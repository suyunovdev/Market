import { describe, expect, it, vi } from 'vitest';
import { nextNumber, type RawQueryExecutor } from './counters.js';

describe('counters.ts', () => {
  it("SQL so'rovi tarkibini va 50 ta parallel chaqiruv sonini tekshiradi (mock)", async () => {
    const counters = new Map<string, number>();
    const queryRaw = vi.fn(
      async (query: TemplateStringsArray, storeId: unknown, key: unknown) => {
        const sql = query.join('?');
        expect(sql).toContain('"StoreCounter"');
        expect(sql).toContain('ON CONFLICT ("storeId", "key")');
        expect(sql).toContain('RETURNING "value"');

        const mapKey = `${String(storeId)}:${String(key)}`;
        const next = (counters.get(mapKey) ?? 0) + 1;
        counters.set(mapKey, next);
        return [{ value: next }];
      },
    );

    const tx: RawQueryExecutor = {
      $queryRaw: queryRaw as unknown as RawQueryExecutor['$queryRaw'],
    };

    const results = await Promise.all(
      Array.from({ length: 50 }, () => nextNumber(tx, 1, 'SALE')),
    );

    expect(results).toHaveLength(50);
    expect(new Set(results).size).toBe(50);
    expect(results.sort((a, b) => a - b)).toEqual(
      Array.from({ length: 50 }, (_, index) => index + 1),
    );
    expect(queryRaw).toHaveBeenCalledTimes(50);
  });

  it.todo(
    "haqiqiy PostgreSQL (StoreCounter jadvali) bilan 50 ta parallel chaqiruvda 1..50 takrorsiz raqam qaytaradi (T-05 dan keyin)",
  );

  it("boshqa do'kon va kalit uchun raqamlash alohida ketadi", async () => {
    const counters = new Map<string, number>();
    const queryRaw = vi.fn(
      async (_query: TemplateStringsArray, storeId: unknown, key: unknown) => {
        const mapKey = `${String(storeId)}:${String(key)}`;
        const next = (counters.get(mapKey) ?? 0) + 1;
        counters.set(mapKey, next);
        return [{ value: next }];
      },
    );

    const tx: RawQueryExecutor = {
      $queryRaw: queryRaw as unknown as RawQueryExecutor['$queryRaw'],
    };

    expect(await nextNumber(tx, 1, 'SALE')).toBe(1);
    expect(await nextNumber(tx, 2, 'SALE')).toBe(1);
    expect(await nextNumber(tx, 1, 'RETURN')).toBe(1);
    expect(await nextNumber(tx, 1, 'SALE')).toBe(2);
  });

  it("baza kutilmagan javob qaytarsa xato tashlaydi", async () => {
    const tx: RawQueryExecutor = {
      $queryRaw: vi.fn(async () => []) as unknown as RawQueryExecutor['$queryRaw'],
    };

    await expect(nextNumber(tx, 1, 'SALE')).rejects.toThrow(/StoreCounter/);
  });
});
