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
 * Sahifalar ro'yxati — arxitektura.md 5.1 jadvali. Menyu, yo'l himoyasi (403) va sarlavha shundan olinadi.
 * Yangi sahifa qo'shish: shu yerga band qo'shing, keyin `page` ni o'z fayliga ulang. Batafsil: docs/frontend.md
 */
export const pageRoutes: PageRoute[] = [
  // --- Kirish (AuthLayout, menyusiz) ---
  {
    path: '/login',
    title: 'Kirish',
    roles: null,
    task: 'T-18',
    page: () => import('@/pages/auth/LoginPage'),
  },
  { path: '/register', title: "Do'kon ochish", roles: null, task: 'T-18' },
  {
    path: '/change-password',
    title: 'Parolni almashtirish',
    roles: [],
    task: 'T-18',
    page: () => import('@/pages/auth/ChangePasswordPage'),
  },

  // --- Asosiy (MainLayout, rolga qarab) ---
  { path: '/dashboard', title: 'Bosh sahifa', roles: ['OWNER', 'MANAGER'], task: 'T-66' },
  { path: '/pos', title: 'Kassa', roles: ['OWNER', 'MANAGER', 'CASHIER'], task: 'T-21' },
  { path: '/pos/shift', title: 'Smena', roles: ['OWNER', 'MANAGER', 'CASHIER'], task: 'T-30' },
  { path: '/sales', title: 'Sotuvlar tarixi', roles: ['OWNER', 'MANAGER', 'CASHIER'], task: 'T-38' },
  { path: '/sales/:id', title: 'Chek', roles: ['OWNER', 'MANAGER', 'CASHIER'], task: 'T-52' },
  // "hamma" = do'kon xodimlari. SUPER_ADMIN do'kon bo'limlarini ko'rmaydi (faqat /admin).
  {
    path: '/products',
    title: 'Tovarlar',
    roles: ['OWNER', 'MANAGER', 'CASHIER', 'STOREKEEPER'],
    task: 'T-20',
  },
  {
    path: '/products/import',
    title: "Excel'dan import",
    roles: ['OWNER', 'MANAGER'],
    task: 'T-51',
  },
  {
    path: '/categories',
    title: 'Toifalar',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-20',
  },
  {
    path: '/stock',
    title: 'Qoldiq',
    roles: ['OWNER', 'MANAGER', 'CASHIER', 'STOREKEEPER'],
    task: 'T-29',
  },
  {
    path: '/stock/movements',
    title: 'Harakatlar tarixi',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-29',
  },
  {
    path: '/receipts',
    title: 'Kirim',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-29',
  },
  {
    path: '/receipts/:id',
    title: 'Kirim hujjati',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-29',
  },
  {
    path: '/write-offs',
    title: 'Hisobdan chiqarish',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-50',
  },
  {
    path: '/inventories',
    title: 'Inventarizatsiya',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-50',
  },
  {
    path: '/inventories/:id',
    title: 'Inventarizatsiya hujjati',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-50',
  },
  {
    path: '/transfers',
    title: "Filiallararo ko'chirish",
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-51',
  },
  { path: '/customers', title: 'Mijozlar', roles: ['OWNER', 'MANAGER', 'CASHIER'], task: 'T-39' },
  {
    path: '/customers/:id',
    title: 'Mijoz kartasi',
    roles: ['OWNER', 'MANAGER', 'CASHIER'],
    task: 'T-53',
  },
  {
    path: '/suppliers',
    title: 'Yetkazib beruvchilar',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-39',
  },
  {
    path: '/suppliers/:id',
    title: 'Yetkazib beruvchi kartasi',
    roles: ['OWNER', 'MANAGER', 'STOREKEEPER'],
    task: 'T-53',
  },
  { path: '/expenses', title: 'Xarajatlar', roles: ['OWNER', 'MANAGER', 'CASHIER'], task: 'T-54' },
  { path: '/reports', title: 'Hisobotlar', roles: ['OWNER', 'MANAGER'], task: 'T-65' },
  {
    path: '/orders',
    title: 'Onlayn buyurtmalar',
    roles: ['OWNER', 'MANAGER', 'CASHIER'],
    task: 'T-62',
  },
  { path: '/staff', title: 'Xodimlar', roles: ['OWNER', 'MANAGER'], task: 'T-19' },
  { path: '/settings', title: 'Sozlamalar', roles: ['OWNER', 'MANAGER'], task: 'T-19' },
  // Profil — o'z shaxsiy sahifasi, barcha rollarga (super-adminga ham) ochiq
  {
    path: '/profile',
    title: 'Profil',
    roles: ['OWNER', 'MANAGER', 'CASHIER', 'STOREKEEPER', 'SUPER_ADMIN'],
    task: 'T-36',
  },
  { path: '/admin', title: 'Super-admin', roles: ['SUPER_ADMIN'], task: 'T-49' },
  { path: '/admin/stores/:id', title: "Do'kon", roles: ['SUPER_ADMIN'], task: 'T-49' },

  // --- Public (BlankLayout, kirmaganlar ham ko'radi) ---
  { path: '/s/:slug', title: 'Vitrina', roles: null, task: 'T-63' },
  { path: '/s/:slug/orders/:token', title: 'Buyurtma holati', roles: null, task: 'T-63' },

  // --- Faqat lokal ---
  {
    path: '/dev/components',
    title: 'Komponentlar vitrini',
    roles: null,
    task: 'T-22',
    page: () => import('@/pages/dev/ComponentsShowcase'),
  },
];
