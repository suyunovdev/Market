import type { ComponentType } from 'react';
import {
  AuditOutlined,
  BarChartOutlined,
  ContactsOutlined,
  CrownOutlined,
  DashboardOutlined,
  DatabaseOutlined,
  ExportOutlined,
  HistoryOutlined,
  ImportOutlined,
  ProfileOutlined,
  SettingOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
  SwapOutlined,
  TagsOutlined,
  TeamOutlined,
  TruckOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import type { Role } from '@/api/auth';
import { canAccess } from '@/auth/access';
import { pageRoutes } from './routes';

export interface MenuItem {
  key: string;
  label: string;
  icon: ComponentType;
  path: string;
  roles: Role[];
}

/**
 * Menyu tartibi va ikonkalari (arxitektura.md 5.1). Sarlavha va rollar `routes.ts` dan olinadi:
 * ruxsatlar bitta joyda. Bu ro'yxatda faqat asosiy bo'limlar bor; ichki sahifalar
 * (`/receipts/:id`, `/stock/movements` ...) menyuga chiqmaydi, lekin yo'li va ruxsati bor.
 */
const MENU: [path: string, icon: ComponentType][] = [
  ['/dashboard', DashboardOutlined],
  ['/pos', ShoppingCartOutlined],
  ['/sales', HistoryOutlined],
  ['/products', ShoppingOutlined],
  ['/categories', TagsOutlined],
  ['/stock', DatabaseOutlined],
  ['/receipts', ImportOutlined],
  ['/write-offs', ExportOutlined],
  ['/inventories', AuditOutlined],
  ['/transfers', SwapOutlined],
  ['/customers', ContactsOutlined],
  ['/suppliers', TruckOutlined],
  ['/expenses', WalletOutlined],
  ['/reports', BarChartOutlined],
  ['/orders', ProfileOutlined],
  ['/staff', TeamOutlined],
  ['/settings', SettingOutlined],
  ['/admin', CrownOutlined],
];

export const menuItems: MenuItem[] = MENU.map(([path, icon]) => {
  const route = pageRoutes.find((r) => r.path === path);
  if (!route) throw new Error(`routes.ts da ${path} yo'q`);
  return { key: path, label: route.title, icon, path, roles: route.roles ?? [] };
});

export function menuFor(role: Role): MenuItem[] {
  return menuItems.filter((item) => canAccess(role, item.roles));
}

/** Joriy yo'lga mos menyu bandi: `/receipts/12` → `/receipts`. */
export function activeMenuKey(pathname: string): string | undefined {
  return menuItems
    .map((item) => item.path)
    .filter((path) => pathname === path || pathname.startsWith(`${path}/`))
    .sort((a, b) => b.length - a.length)[0];
}
