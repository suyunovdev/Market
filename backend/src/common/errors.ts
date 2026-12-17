import { HttpException, HttpStatus } from '@nestjs/common';

/** docs/api.md, 2-bo'lim. Yangi kod qo'shilsa — shu ro'yxatga va api.md ga bir PR'da. */
export const ErrorCode = {
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  UNAUTHORIZED: 'UNAUTHORIZED',
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  FORBIDDEN: 'FORBIDDEN',
  BRANCH_FORBIDDEN: 'BRANCH_FORBIDDEN',
  USER_BLOCKED: 'USER_BLOCKED',
  STORE_BLOCKED: 'STORE_BLOCKED',
  PASSWORD_CHANGE_REQUIRED: 'PASSWORD_CHANGE_REQUIRED',
  NOT_FOUND: 'NOT_FOUND',
  CONFLICT: 'CONFLICT',
  PHONE_TAKEN: 'PHONE_TAKEN',
  BARCODE_TAKEN: 'BARCODE_TAKEN',
  SHIFT_ALREADY_OPEN: 'SHIFT_ALREADY_OPEN',
  INVALID_QUANTITY: 'INVALID_QUANTITY',
  INSUFFICIENT_STOCK: 'INSUFFICIENT_STOCK',
  SHIFT_REQUIRED: 'SHIFT_REQUIRED',
  PAYMENT_MISMATCH: 'PAYMENT_MISMATCH',
  DEBT_REQUIRES_CUSTOMER: 'DEBT_REQUIRES_CUSTOMER',
  DEBT_LIMIT_EXCEEDED: 'DEBT_LIMIT_EXCEEDED',
  DISCOUNT_NOT_ALLOWED: 'DISCOUNT_NOT_ALLOWED',
  PAYMENT_EXCEEDS_DEBT: 'PAYMENT_EXCEEDS_DEBT',
  RETURN_EXCEEDS_SOLD: 'RETURN_EXCEEDS_SOLD',
  RETURN_PERIOD_EXPIRED: 'RETURN_PERIOD_EXPIRED',
  DOCUMENT_NOT_DRAFT: 'DOCUMENT_NOT_DRAFT',
  INVENTORY_NOT_COUNTED: 'INVENTORY_NOT_COUNTED',
  INVALID_STATUS_TRANSITION: 'INVALID_STATUS_TRANSITION',
  PLAN_LIMIT_REACHED: 'PLAN_LIMIT_REACHED',
  PLAN_FEATURE_UNAVAILABLE: 'PLAN_FEATURE_UNAVAILABLE',
  ORDERS_DISABLED: 'ORDERS_DISABLED',
  MIN_ORDER_AMOUNT: 'MIN_ORDER_AMOUNT',
  LAST_BRANCH: 'LAST_BRANCH',
  FILE_TOO_LARGE: 'FILE_TOO_LARGE',
  FILE_TYPE_NOT_ALLOWED: 'FILE_TYPE_NOT_ALLOWED',
  TOO_MANY_REQUESTS: 'TOO_MANY_REQUESTS',
  INTERNAL_ERROR: 'INTERNAL_ERROR',
} as const;

export type ErrorCodeType = (typeof ErrorCode)[keyof typeof ErrorCode];

export interface ErrorResponseDto {
  statusCode: number;
  code: ErrorCodeType;
  message: string;
  details?: unknown;
  path: string;
  timestamp: string;
}

/**
 * Biznes xatosi: `throw new AppException(ErrorCode.INSUFFICIENT_STOCK, 422, 'Qoldiq yetarli emas', { items })`.
 * Global filter uni api.md 2-bo'limdagi shaklga keltiradi.
 */
export class AppException extends HttpException {
  public readonly code: ErrorCodeType;
  public readonly details?: unknown;

  constructor(code: ErrorCodeType, status: HttpStatus, message: string, details?: unknown) {
    super({ statusCode: status, code, message, details }, status);
    this.code = code;
    this.details = details;
  }
}
