import { describe, expect, it } from 'vitest';
import type { Me } from '@/api/auth';
import { canChooseBranch, resolveBranchId, type MeWithBranch } from './branch';

function makeUser(role: Me['role'], branchId: number | null = null): MeWithBranch {
  return { id: 1, fullName: 'Test', role, branchId } as MeWithBranch;
}

const branches = [
  { id: 10, name: 'Chilonzor' },
  { id: 20, name: 'Yunusobod' },
];

describe('resolveBranchId', () => {
  it("foydalanuvchi yo'q bo'lsa null", () => {
    expect(resolveBranchId(null, branches)).toBeNull();
  });

  it('CASHIER uchun doim me.branchId', () => {
    expect(resolveBranchId(makeUser('CASHIER', 20), branches)).toBe(20);
    expect(resolveBranchId(makeUser('CASHIER', 20), branches, 10)).toBe(20);
    expect(resolveBranchId(makeUser('CASHIER', null), branches)).toBeNull();
  });

  it('STOREKEEPER uchun doim me.branchId', () => {
    expect(resolveBranchId(makeUser('STOREKEEPER', 10), branches, 20)).toBe(10);
  });

  it("OWNER uchun birinchi filial (tanlov bo'lmasa)", () => {
    expect(resolveBranchId(makeUser('OWNER', 20), branches)).toBe(10);
  });

  it("tanlangan filial ro'yxatda bo'lsa o'sha qaytadi", () => {
    expect(resolveBranchId(makeUser('MANAGER', null), branches, 20)).toBe(20);
  });

  it("tanlangan filial ro'yxatda bo'lmasa birinchi filial", () => {
    expect(resolveBranchId(makeUser('OWNER', null), branches, 99)).toBe(10);
  });

  it("filiallar ro'yxati bo'sh bo'lsa me.branchId ga qaytadi", () => {
    expect(resolveBranchId(makeUser('OWNER', 20), [])).toBe(20);
  });
});

describe('canChooseBranch', () => {
  it('CASHIER va STOREKEEPER tanlay olmaydi', () => {
    expect(canChooseBranch(makeUser('CASHIER'))).toBe(false);
    expect(canChooseBranch(makeUser('STOREKEEPER'))).toBe(false);
  });

  it('qolgan rollar tanlay oladi', () => {
    expect(canChooseBranch(makeUser('OWNER'))).toBe(true);
    expect(canChooseBranch(makeUser('MANAGER'))).toBe(true);
    expect(canChooseBranch(makeUser('SUPER_ADMIN'))).toBe(true);
  });
});
