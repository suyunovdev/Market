import { HttpStatus } from '@nestjs/common';
import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from '../common/errors.js';
import {
  assertTransferBranches,
  mergeTransferItems,
  planTransferMovements,
  type TransferBranch,
} from './transfer-rules.js';

const branch = (id: number, patch: Partial<TransferBranch> = {}): TransferBranch => ({
  id,
  storeId: 1,
  isActive: true,
  ...patch,
});

const expectAppError = (fn: () => void, code: string, status: number) => {
  try {
    fn();
  } catch (error) {
    expect(error).toBeInstanceOf(AppException);
    expect((error as AppException).code).toBe(code);
    expect((error as AppException).getStatus()).toBe(status);
    return;
  }
  throw new Error('Xato chiqishi kutilgan edi');
};

describe('assertTransferBranches', () => {
  const base = { storeId: 1, role: 'OWNER', userBranchId: null };

  it("bir xil filialga ko'chirib bo'lmaydi", () => {
    expectAppError(
      () => assertTransferBranches({ ...base, from: branch(1), to: branch(1) }),
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
    );
  });

  it("boshqa do'kon filiali — 403", () => {
    expectAppError(
      () => assertTransferBranches({ ...base, from: branch(1), to: branch(2, { storeId: 9 }) }),
      ErrorCode.BRANCH_FORBIDDEN,
      HttpStatus.FORBIDDEN,
    );
  });

  it("nofaol filialga bo'lmaydi", () => {
    expectAppError(
      () => assertTransferBranches({ ...base, from: branch(1), to: branch(2, { isActive: false }) }),
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
    );
  });

  it("omborchi faqat o'z filialidan ko'chiradi", () => {
    expectAppError(
      () =>
        assertTransferBranches({ ...base, role: 'STOREKEEPER', userBranchId: 2, from: branch(1), to: branch(2) }),
      ErrorCode.BRANCH_FORBIDDEN,
      HttpStatus.FORBIDDEN,
    );
    expect(() =>
      assertTransferBranches({ ...base, role: 'STOREKEEPER', userBranchId: 1, from: branch(1), to: branch(2) }),
    ).not.toThrow();
  });

  it("filial topilmasa — 404", () => {
    expectAppError(
      () => assertTransferBranches({ ...base, from: branch(1), to: undefined }),
      ErrorCode.NOT_FOUND,
      HttpStatus.NOT_FOUND,
    );
  });
});

describe('planTransferMovements', () => {
  it("bir xil tovar qatorlarini birlashtiradi", () => {
    expect(
      mergeTransferItems([
        { productId: 1, quantity: 1.5 },
        { productId: 2, quantity: 3 },
        { productId: 1, quantity: 0.5 },
      ]),
    ).toEqual([
      { productId: 1, quantity: 2 },
      { productId: 2, quantity: 3 },
    ]);
  });

  it("har tovar uchun juft harakat: manbadan −, qabulga +", () => {
    const movements = planTransferMovements({
      fromBranchId: 1,
      toBranchId: 2,
      items: [{ productId: 41, quantity: 4 }],
      fromStock: new Map([[41, { quantity: 10, reserved: 0 }]]),
    });
    expect(movements).toEqual([
      { branchId: 1, productId: 41, type: 'TRANSFER_OUT', quantity: -4 },
      { branchId: 2, productId: 41, type: 'TRANSFER_IN', quantity: 4 },
    ]);
  });

  it("band qoldiqni hisobga oladi: 10 dona, 8 band, 3 ko'chirish → 422", () => {
    expectAppError(
      () =>
        planTransferMovements({
          fromBranchId: 1,
          toBranchId: 2,
          items: [{ productId: 41, quantity: 3 }],
          fromStock: new Map([[41, { quantity: 10, reserved: 8 }]]),
        }),
      ErrorCode.INSUFFICIENT_STOCK,
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  });

  it("qoldiqdan ko'p ko'chirib bo'lmaydi — hamma yetishmovchilik bitta xatoda", () => {
    try {
      planTransferMovements({
        fromBranchId: 1,
        toBranchId: 2,
        items: [
          { productId: 41, quantity: 5 },
          { productId: 42, quantity: 1 },
        ],
        fromStock: new Map([
          [41, { quantity: 4, reserved: 0 }],
          [42, { quantity: 0, reserved: 0 }],
        ]),
      });
      throw new Error('Xato chiqishi kutilgan edi');
    } catch (error) {
      expect(error).toBeInstanceOf(AppException);
      const app = error as AppException;
      expect(app.code).toBe(ErrorCode.INSUFFICIENT_STOCK);
      expect(app.details).toEqual({
        items: [
          { productId: 41, available: 4, requested: 5 },
          { productId: 42, available: 0, requested: 1 },
        ],
      });
    }
  });

  it("miqdor 0 yoki manfiy — INVALID_QUANTITY", () => {
    expectAppError(
      () =>
        planTransferMovements({
          fromBranchId: 1,
          toBranchId: 2,
          items: [{ productId: 41, quantity: 0 }],
          fromStock: new Map([[41, { quantity: 10, reserved: 0 }]]),
        }),
      ErrorCode.INVALID_QUANTITY,
      HttpStatus.UNPROCESSABLE_ENTITY,
    );
  });
});
