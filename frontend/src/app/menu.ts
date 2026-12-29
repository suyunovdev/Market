import type { ComponentType } from 'react';
import {
  CrownOutlined,
  DashboardOutlined,
  InboxOutlined,
  ShoppingCartOutlined,
  TeamOutlined,
  TruckOutlined,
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
 * Menyu tartibi va ikonkalari. Sarlavha va rollar `routes.ts` dan olinadi: ruxsatlar bitta joyda.
 * T-07 da Dalerjon 5.1-jadvaldagi hamma bo'limni qo'shadi.
 */
const MENU: [path: string, icon: ComponentType][] = [
  ['/dashboard', DashboardOutlined],
  ['/pos', ShoppingCartOutlined],
  ['/stock', InboxOutlined],
  ['/customers', TeamOutlined],
  ['/suppliers', TruckOutlined],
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
