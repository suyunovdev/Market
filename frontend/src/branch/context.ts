import { createContext } from 'react';
import type { BranchOption } from './branch';

export interface BranchState {
  /** Joriy filial id si; hali ma'lum bo'lmasa `null`. */
  branchId: number | null;
  /** Foydalanuvchi ko'ra oladigan filiallar (T-36: GET /api/branches). */
  branches: BranchOption[];
  /** Filialni almashtirish; CASHIER/STOREKEEPER uchun e'tiborsiz qoldiriladi. */
  setBranchId: (id: number) => void;
}

export const BranchContext = createContext<BranchState | null>(null);
