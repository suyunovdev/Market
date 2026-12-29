import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';
import { BranchAccessService } from './branch-access.service.js';

describe('BranchAccessService', () => {
  const service = new BranchAccessService();
  const cashier = { id: 3, role: Role.CASHIER, branchId: 1 };
  const owner = { id: 1, role: Role.OWNER, branchId: null };

  it("kassir o'z filialiga kira oladi", () => {
    expect(() => service.assertBranch(cashier, 1)).not.toThrow();
    expect(service.resolveBranch(cashier)).toBe(1);
    expect(service.resolveBranch(cashier, 1)).toBe(1);
  });

  it('kassir boshqa filialga kirsa 403 BRANCH_FORBIDDEN tashlaydi', () => {
    try {
      service.assertBranch(cashier, 2);
      expect.unreachable('403 BRANCH_FORBIDDEN tashlanishi kerak edi');
    } catch (error) {
      expect(error).toBeInstanceOf(AppException);
      const appError = error as AppException;
      expect(appError.getStatus()).toBe(403);
      expect(appError.code).toBe(ErrorCode.BRANCH_FORBIDDEN);
    }
  });

  it('OWNER va MANAGER barcha filiallarga kira oladi', () => {
    expect(() => service.assertBranch(owner, 99)).not.toThrow();
    expect(service.resolveBranch(owner)).toBeNull();
    expect(service.resolveBranch(owner, 2)).toBe(2);
  });
});
