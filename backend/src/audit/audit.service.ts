import { Injectable, Logger } from '@nestjs/common';

export interface AuditEntry {
  /** Kim qildi. Kirish urinishida xodim topilmasa — `null`. */
  actorId: number | null;
  /** `LOGIN`, `LOGIN_FAILED`, `CREATE`, `UPDATE`, `DELETE`, `CHANGE_PASSWORD` ... */
  action: string;
  /** Model nomi: `User`, `Product`, `Sale` ... */
  entity: string;
  entityId?: number | null;
  summary?: string;
  before?: Record<string, unknown>;
  after?: Record<string, unknown>;
  ip?: string | null;
}

/**
 * Tranzaksiya klienti. `AuditLog` jadvali paydo bo'lgach (T-05) bu yerga
 * `Prisma.TransactionClient` qo'yiladi — imzo o'zgarmaydi.
 */
export type AuditTx = unknown;

/** Parol, xesh va tokenlarni logga yozmaslik. */
export function redactSensitive(obj?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!obj) return undefined;
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    result[key] = /password|hash|token|secret/i.test(key) ? '[REDACTED]' : value;
  }
  return result;
}

/**
 * Audit jurnali. Imzo — arxitektura.md 4.1: `AuditService.log(entry, tx?)`.
 *
 * SKELET: hozircha server logiga yozadi, chunki `AuditLog` jadvali hali yo'q.
 * T-05 (jadval) va T-13 (`storeId` kontekstdan) da Muhammadali uni bazaga yozadigan qiladi.
 * Boshqa modullar hozirdan shu metodni chaqiraveradi — keyin hech narsa o'zgarmaydi.
 */
@Injectable()
export class AuditService {
  private readonly logger = new Logger('Audit');

  async log(entry: AuditEntry, _tx?: AuditTx): Promise<void> {
    this.logger.log(
      JSON.stringify({
        ...entry,
        before: redactSensitive(entry.before),
        after: redactSensitive(entry.after),
      }),
    );
  }
}
