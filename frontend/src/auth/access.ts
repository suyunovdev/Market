import type { Role } from '@/api/auth';

/** Yo'l rollari: `null` — himoyasiz, `[]` — hamma kirgan xodim, aks holda shu rollardan biri. */
export function canAccess(role: Role, routeRoles: readonly Role[] | null): boolean {
  if (routeRoles === null || routeRoles.length === 0) return true;
  return routeRoles.includes(role);
}
