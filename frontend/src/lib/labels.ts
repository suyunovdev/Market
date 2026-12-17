/**
 * Holat va rol nomlari hamda ranglari — bitta joyda (arxitektura.md 5).
 * Komponentda rang kodi yozilmaydi: `StatusTag` shu yerdan oladi.
 *
 * SKELET: faqat rollar. Hujjat holatlari, to'lov usullari, buyurtma holatlari va ranglar
 * Nurmuhammadning tokenlari (T-09) bilan T-07 va T-22 da qo'shiladi.
 */
import type { Role } from '@/api/auth';

export interface StatusMeta {
  label: string;
  textColor: string;
  bgColor: string;
  borderColor: string;
}

export const ROLE_MAP: Record<Role, StatusMeta> = {
  SUPER_ADMIN: {
    label: 'Platforma admini',
    textColor: '#7E22CE',
    bgColor: '#FAF5FF',
    borderColor: '#E9D5FF',
  },
  OWNER: {
    label: "Do'kon egasi",
    textColor: '#1D4ED8',
    bgColor: '#EFF6FF',
    borderColor: '#BFDBFE',
  },
  MANAGER: {
    label: 'Menejer',
    textColor: '#0E7490',
    bgColor: '#ECFEFF',
    borderColor: '#A5F3FC',
  },
  CASHIER: {
    label: 'Kassir',
    textColor: '#15803D',
    bgColor: '#F0FDF4',
    borderColor: '#BBF7D0',
  },
  STOREKEEPER: {
    label: 'Omborchi',
    textColor: '#B45309',
    bgColor: '#FFFBEB',
    borderColor: '#FDE68A',
  },
};
