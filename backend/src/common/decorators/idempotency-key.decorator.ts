import { createParamDecorator, ExecutionContext, HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../errors.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface RequestWithHeaders {
  headers: Record<string, string | string[] | undefined>;
}

/** So'rov sarlavhasidan Idempotency-Key (UUID) ni o'qiydi va tekshiradi. */
export function extractIdempotencyKey(request: RequestWithHeaders): string {
  const raw = request.headers['idempotency-key'];
  const value = typeof raw === 'string' ? raw.trim() : '';

  if (!value || !UUID_REGEX.test(value)) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Idempotency-Key sarlavhasi majburiy va UUID formatida bo'lishi kerak",
      {
        fields: [
          {
            field: 'Idempotency-Key',
            message: "To'g'ri UUID yuboring",
          },
        ],
      },
    );
  }

  return value.toLowerCase();
}

/**
 * Pul yaratadigan so'rovlarda dublikatdan himoya qilish uchun sarlavha dekoratori.
 * Qiymatni kichik harfga (lowercase) normallashtiradi — bazadagi unique taqqoslash uchun.
 *
 * Muhim: parametr dekoratori Swagger'ga sarlavha qo'shmaydi, shuning uchun endpoint ustida
 * `@ApiHeader({ name: 'Idempotency-Key', required: true })` ham yozilishi kerak.
 *
 * Misol:
 * ```ts
 * @ApiHeader({ name: 'Idempotency-Key', required: true })
 * create(@IdempotencyKey() idempotencyKey: string) {}
 * ```
 */
export const IdempotencyKey = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  const request = ctx.switchToHttp().getRequest<RequestWithHeaders>();
  return extractIdempotencyKey(request);
});
