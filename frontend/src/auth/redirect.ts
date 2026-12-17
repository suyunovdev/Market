import type { Role } from '@/api/auth';

/** arxitektura.md 5.1: kirgandan keyin rolga qarab bosh sahifa. */
const HOME_BY_ROLE: Record<Role, string> = {
  SUPER_ADMIN: '/admin',
  OWNER: '/dashboard',
  MANAGER: '/dashboard',
  CASHIER: '/pos',
  STOREKEEPER: '/stock',
};

export function homePathFor(role: Role): string {
  return HOME_BY_ROLE[role] ?? '/stock';
}

/** `next` faqat ichki yo'l bo'lsa qaytadi: `/` bilan boshlanadi, `//` yoki `/\` bilan emas. */
export function safeNext(next: string | null | undefined): string | null {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\'))
    return null;
  return next;
}
