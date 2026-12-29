import { useContext } from 'react';
import { BranchContext, type BranchState } from './context';

export function useBranch(): BranchState {
  const branch = useContext(BranchContext);
  if (!branch) throw new Error('useBranch faqat BranchProvider ichida ishlaydi');
  return branch;
}
