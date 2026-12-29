import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';

/**
 * T-45: filiallararo ko'chirish qoidalari.
 * Sof tekshiruv — bazaga tegmaydi. Tranzaksiyada `apply()` chaqiriladi:
 * har qator uchun TRANSFER_OUT (−qty) manbadan, TRANSFER_IN (+qty) qabul qiluvchiga.
 */
export interface TransferBranch {
  id: number;
  storeId: number;
  isActive: boolean;
}

export interface TransferItemInput {
  productId: number;
  quantity: number;
}

export interface TransferStockSnapshot {
  quantity: number;
  reserved: number;
}

export interface TransferMovement {
  branchId: number;
  productId: number;
  type: 'TRANSFER_OUT' | 'TRANSFER_IN';
  quantity: number;
}

/**
 * Filiallarni tekshiradi:
 * - from ≠ to;
 * - ikkalasi ham shu do'konniki va faol;
 * - STOREKEEPER faqat o'z filialidan ko'chira oladi (`assertBranch`).
 */
export function assertTransferBranches(params: {
  from: TransferBranch | undefined;
  to: TransferBranch | undefined;
  storeId: number;
  role: string;
  userBranchId: number | null;
}): void {
  const { from, to, storeId, role, userBranchId } = params;
  if (!from || !to) {
    throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Filial topilmadi');
  }
  if (from.id === to.id) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Manba va qabul qiluvchi filial bir xil bo'lmasin",
      { fields: [{ field: 'toBranchId', message: 'fromBranchId dan farq qilsin' }] },
    );
  }
  if (from.storeId !== storeId || to.storeId !== storeId) {
    throw new AppException(
      ErrorCode.BRANCH_FORBIDDEN,
      HttpStatus.FORBIDDEN,
      "Filial shu do'konga tegishli emas",
    );
  }
  if (!from.isActive || !to.isActive) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Nofaol filialga ko'chirib bo'lmaydi",
    );
  }
  if (role === 'STOREKEEPER' && userBranchId !== from.id) {
    throw new AppException(
      ErrorCode.BRANCH_FORBIDDEN,
      HttpStatus.FORBIDDEN,
      "Omborchi faqat o'z filialidan ko'chira oladi",
    );
  }
}

/** Bir tovar bir necha qatorda kelsa — miqdorlarni qo'shadi (tartib saqlanadi). */
export function mergeTransferItems(items: TransferItemInput[]): TransferItemInput[] {
  const byProduct = new Map<number, number>();
  for (const item of items) {
    byProduct.set(item.productId, (byProduct.get(item.productId) ?? 0) + item.quantity);
  }
  return [...byProduct.entries()].map(([productId, quantity]) => ({
    productId,
    quantity: Math.round(quantity * 1000) / 1000,
  }));
}

/**
 * Manba filialda qoldiq yetarliligini tekshiradi (bo'sh = quantity − reserved).
 * Yetmagan tovarlar bo'lsa — bitta 422 INSUFFICIENT_STOCK (`details.items`).
 */
export function assertTransferAvailable(
  items: TransferItemInput[],
  fromStock: ReadonlyMap<number, TransferStockSnapshot>,
): void {
  const shortages: { productId: number; available: number; requested: number }[] = [];
  for (const item of items) {
    if (item.quantity <= 0) {
      throw new AppException(
        ErrorCode.INVALID_QUANTITY,
        HttpStatus.UNPROCESSABLE_ENTITY,
        "Miqdor noldan katta bo'lishi kerak",
        { field: 'quantity', productId: item.productId, value: item.quantity },
      );
    }
    const snap = fromStock.get(item.productId);
    const available = snap ? snap.quantity - snap.reserved : 0;
    if (item.quantity > available) {
      shortages.push({ productId: item.productId, available, requested: item.quantity });
    }
  }
  if (shortages.length > 0) {
    throw new AppException(
      ErrorCode.INSUFFICIENT_STOCK,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Ko'chirish uchun qoldiq yetarli emas",
      { items: shortages },
    );
  }
}

/**
 * Juft harakatlar: har tovar uchun chiqim (manbadan) va kirim (qabul qiluvchiga).
 * Qoldiq avval tekshiriladi. Tannarx bu yerda o'zgarmaydi.
 */
export function planTransferMovements(params: {
  fromBranchId: number;
  toBranchId: number;
  items: TransferItemInput[];
  fromStock: ReadonlyMap<number, TransferStockSnapshot>;
}): TransferMovement[] {
  const { fromBranchId, toBranchId, items, fromStock } = params;
  const merged = mergeTransferItems(items);
  assertTransferAvailable(merged, fromStock);
  const movements: TransferMovement[] = [];
  for (const item of merged) {
    movements.push({
      branchId: fromBranchId,
      productId: item.productId,
      type: 'TRANSFER_OUT',
      quantity: -item.quantity,
    });
    movements.push({
      branchId: toBranchId,
      productId: item.productId,
      type: 'TRANSFER_IN',
      quantity: item.quantity,
    });
  }
  return movements;
}
