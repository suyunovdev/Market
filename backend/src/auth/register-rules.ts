import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { normalizePhone } from '../common/phone.js';
import type { RegisterDto } from './dto/register.dto.js';

/** Yangi do'kon uchun avtomatik yaratiladigan xarajat toifalari (arxitektura.md, 7.1). */
export const DEFAULT_EXPENSE_CATEGORIES = [
  'Ijara',
  'Kommunal',
  'Oylik',
  'Transport',
  'Boshqa',
] as const;

const MS_PER_DAY = 86_400_000;

export interface NormalizedRegisterInput {
  storeName: string;
  fullName: string;
  phone: string;
  password: string;
}

/**
 * Ro'yxatdan o'tish ma'lumotlarini normallashtiradi va biznes qoidalarini tekshiradi:
 * - telefon +998XXXXXXXXX formatida
 * - parol telefon raqami bilan bir xil emas
 */
export function validateRegisterInput(dto: RegisterDto): NormalizedRegisterInput {
  const storeName = dto.storeName.trim();
  const fullName = dto.fullName.trim();
  const rawPhone = dto.phone.trim();

  if (storeName.length < 2 || storeName.length > 60) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Do'kon nomi 2-60 belgi bo'lishi kerak",
      { fields: [{ field: 'storeName', message: "Do'kon nomi 2-60 belgi bo'lishi kerak" }] },
    );
  }

  const phone = normalizePhone(rawPhone);
  if (!phone) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Telefon raqami noto'g'ri",
      { fields: [{ field: 'phone', message: "Telefon raqami noto'g'ri" }] },
    );
  }

  const rawDigits = rawPhone.replace(/\D/g, '');
  const passwordDigits = dto.password.replace(/\D/g, '');
  if (dto.password === phone || dto.password === rawPhone || (rawDigits.length >= 9 && passwordDigits === rawDigits)) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Parol telefon raqami bilan bir xil bo'lishi mumkin emas",
      {
        fields: [
          {
            field: 'password',
            message: "Parol telefon raqami bilan bir xil bo'lishi mumkin emas",
          },
        ],
      },
    );
  }

  return { storeName, fullName, phone, password: dto.password };
}

/** Sinov muddati tugash vaqtini hisoblaydi (UTC). */
export function computeTrialExpiry(now: Date, trialDays: number): Date {
  return new Date(now.getTime() + trialDays * MS_PER_DAY);
}
