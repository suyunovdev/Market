import type { Me } from '@/api/auth';

/** Filial tanlagichi uchun qisqa ma'lumot (T-36 shu ro'yxatni to'ldiradi). */
export interface BranchOption {
  id: number;
  name: string;
}

/**
 * Backend `me` javobida bu maydonlar T-11 da qo'shiladi (docs/api.md §3).
 * Ular kelguncha ixtiyoriy, shuning uchun `Me` ga qo'shib o'qiymiz.
 */
export type MeWithBranch = Me & {
  branchId?: number | null;
  store?: { name: string } | null;
};

/** T-07 (§5): bu rollar filialni o'zi tanlamaydi — doim `me.branchId`. */
const FIXED_BRANCH_ROLES: ReadonlyArray<Me['role']> = ['CASHIER', 'STOREKEEPER'];

/** Filialni qo'lda tanlash mumkinmi (T-36 dagi tanlagich shunga qaraydi). */
export function canChooseBranch(user: Me | null | undefined): boolean {
  if (!user) return false;
  return !FIXED_BRANCH_ROLES.includes(user.role);
}

/**
 * Joriy filialni aniqlaydi (stub):
 * - CASHIER / STOREKEEPER → `me.branchId` (qat'iy);
 * - boshqalar → tanlagan filiali, bo'lmasa birinchi filial, u ham bo'lmasa `me.branchId`.
 */
export function resolveBranchId(
  user: Me | null | undefined,
  branches: ReadonlyArray<BranchOption>,
  chosen: number | null = null,
): number | null {
  if (!user) return null;
  const meBranchId = (user as MeWithBranch).branchId ?? null;
  if (!canChooseBranch(user)) return meBranchId;
  if (chosen !== null && branches.some((b) => b.id === chosen)) return chosen;
  return branches[0]?.id ?? meBranchId;
}
