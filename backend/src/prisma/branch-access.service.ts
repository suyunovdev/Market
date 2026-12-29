import { HttpStatus, Injectable } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import type { Role } from '../generated/prisma/client.js';

export interface BranchScopedUser {
  id: number;
  role: Role;
  branchId: number | null;
}

/**
 * Filial ruxsatini tekshirish servisi (arxitektura.md, 4.1 va 9-bo'lim).
 * - CASHIER va STOREKEEPER: faqat o'z filiali (`user.branchId`).
 * - OWNER va MANAGER (`branchId = null`): barcha filiallar.
 *
 * Eslatma: T-05 da `Branch` jadvali qo'shilgach, filial shu do'konniki ekanini
 * bazadan tekshirib topilmasa `404 NOT_FOUND` qaytarish ham ulanadi.
 */
@Injectable()
export class BranchAccessService {
  assertBranch(user: BranchScopedUser, branchId: number): void {
    if (user.branchId !== null && user.branchId !== branchId) {
      throw new AppException(
        ErrorCode.BRANCH_FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'Boshqa filial bilan ishlashga ruxsat yo\'q',
      );
    }
  }

  resolveBranch(user: BranchScopedUser, branchId?: number): number | null {
    if (user.branchId !== null) {
      if (branchId === undefined) {
        return user.branchId;
      }
      this.assertBranch(user, branchId);
      return branchId;
    }

    return branchId ?? null;
  }
}
