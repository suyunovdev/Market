import type { ComponentType } from 'react';
import type { Role } from '@/api/auth';

export interface PageRoute {
  path: string;
  title: string;
  /** Kimga ochiq. Bo'sh massiv: hamma kirgan xodim. `null`: kirmagan foydalanuvchi yoki himoyasiz. */
  roles: Role[] | null;
  task: string;
  /** Sahifa tayyor bo'lsa: `() => import('@/pages/...')`. Yo'q bo'lsa "tez orada" sahifasi ochiladi. */
  page?: () => Promise<{ default: ComponentType }>;
}

/**
 * Sahifalar ro'yxati — arxitektura.md 5.1. Menyu va yo'l himoyasi shu ro'yxatdan olinadi.
 *
 * SKELET: faqat kirish va rollar bo'yicha bosh sahifalar. Qolgan sahifalarni
 * Dalerjon (T-07) 5.1-jadval bo'yicha qo'shadi; sahifa egasi `page` ni ulaydi.
 */
export const pageRoutes: PageRoute[] = [
  {
    path: '/login',
    title: 'Kirish',
    roles: null,
    task: 'T-18',
    page: () => import('@/pages/auth/LoginPage'),
  },
  {
    path: '/change-password',
    title: 'Parolni almashtirish',
    roles: [],
    task: 'T-18',
    page: () => import('@/pages/auth/ChangePasswordPage'),
  },
  { path: '/dashboard', title: 'Bosh sahifa', roles: ['OWNER', 'MANAGER'], task: 'T-66' },
  { path: '/pos', title: 'Kassa', roles: ['OWNER', 'MANAGER', 'CASHIER'], task: 'T-21' },
  { path: '/stock', title: 'Qoldiq', roles: [], task: 'T-29' },
  {
    path: '/customers/:id',
    title: 'Mijoz kartasi',
    roles: ['OWNER', 'MANAGER', 'CASHIER'],
    task: 'T-53',
    page: () => import('@/pages/customers/CustomerDetailPage'),
  },
  {
    path: '/suppliers/:id',
    title: 'Yetkazib beruvchi kartasi',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-53',
    page: () => import('@/pages/suppliers/SupplierCardPage'),
  },
  { path: '/admin', title: 'Super-admin', roles: ['SUPER_ADMIN'], task: 'T-49' },
  {
    path: '/dev/components',
    title: 'Komponentlar vitrini',
    roles: null,
    task: 'T-22',
    page: () => import('@/pages/dev/ComponentsShowcase'),
  },
];
