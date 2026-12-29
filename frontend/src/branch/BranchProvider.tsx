import { useMemo, useState, type ReactNode } from 'react';
import { useAuth } from '@/auth/useAuth';
import { canChooseBranch, resolveBranchId, type BranchOption } from './branch';
import { BranchContext, type BranchState } from './context';

/**
 * Joriy filialni butun ilovaga tarqatadi (T-07 §5 — stub).
 * Hozircha filiallar ro'yxati bo'sh: T-36 da GET /api/branches qo'shiladi.
 */
const NO_BRANCHES: BranchOption[] = [];

export function BranchProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [chosen, setChosen] = useState<number | null>(null);
  const branches = NO_BRANCHES;

  const value = useMemo<BranchState>(() => {
    return {
      branchId: resolveBranchId(user, branches, chosen),
      branches,
      setBranchId: (id: number) => {
        if (canChooseBranch(user)) setChosen(id);
      },
    };
  }, [user, branches, chosen]);

  return <BranchContext.Provider value={value}>{children}</BranchContext.Provider>;
}
