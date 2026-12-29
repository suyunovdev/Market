/**
 * Qiymatlarni ko'rsatish (F-2 dan olingan). T-22 da Umidjon tekshiradi va `formatQty` qo'shadi.
 * - Pul: butun so'm, minglar bo'shliq bilan, "so'm" qo'shimchasi
 * - Telefon: +998XXXXXXXXX (api.md 1-bo'lim)
 * - Vaqt: Asia/Tashkent (UTC+5)
 */

export const TASHKENT_OFFSET_MS = 5 * 60 * 60 * 1000;

export type Unit = 'PIECE' | 'KG' | 'LITER' | 'METER';

export const UNIT_SHORT: Record<Unit, string> = {
  PIECE: 'dona',
  KG: 'kg',
  LITER: 'l',
  METER: 'm',
};

/**
 * Miqdorni birlik bilan formatlaydi:
 * formatQty(1.25, 'KG') -> "1,25 kg"
 * formatQty(3, 'PIECE') -> "3 dona"
 */
export function formatQty(quantity: number, unit: Unit): string {
  if (typeof quantity !== 'number' || !Number.isFinite(quantity)) {
    return `0 ${UNIT_SHORT[unit]}`;
  }
  if (unit === 'PIECE') {
    return `${Math.round(quantity)} ${UNIT_SHORT[unit]}`;
  }
  const rounded = Math.round(quantity * 1000) / 1000;
  const text = rounded.toFixed(3).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
  return `${text || '0'} ${UNIT_SHORT[unit]}`;
}

/**
 * Pul miqdorini formatlaydi: 350000 -> "350 000 so'm"
 * Nol va manfiy summalarni to'g'ri ko'rsatadi:
 * 0 -> "0 so'm"
 * -50000 -> "-50 000 so'm"
 */
export function formatMoney(amount: number): string {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return "0 so'm";
  }
  const rounded = Math.round(amount);
  const isNegative = rounded < 0;
  const absStr = Math.abs(rounded).toString();
  const formattedAbs = absStr.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${isNegative ? '-' : ''}${formattedAbs} so'm`;
}

/**
 * Telefon raqamini standart formatga keltiradi (+998XXXXXXXXX)
 * Backend bilan 100% bir xil qoidada ishlaydi:
 * - To'g'ri kiritilsa: "+998XXXXXXXXX"
 * - Noto'g'ri kiritilsa (harflar bo'lsa, noto'g'ri uzunlik, bo'sh): null
 *
 * Qoidalar (backend `common/phone.ts` bilan bir xil):
 * - 9 ta raqam bo'lsa (masalan: "90 123 45 67") -> "+998901234567"
 * - 12 ta raqam bo'lsa va 998 bilan boshlansa -> "+998901234567"
 * - Harf yoki taqiqlangan belgilar bo'lsa (masalan: "90abc1234567") -> null (jimgina tashlab yuborilmaydi)
 * - Bo'sh qiymat -> null
 * - 8 yoki 13 ta raqam -> null
 */
export function normalizePhone(raw: string | null | undefined): string | null {
  if (!raw || typeof raw !== 'string') {
    return null;
  }

  const trimmed = raw.trim();
  if (!trimmed) {
    return null;
  }

  // Raqam, probel, qavslar, chiziqcha va boshidagi '+' dan boshqa har qanday belgi (harf, belgi) bo'lsa - xato
  // Masalan: "90abc1234567" -> darhol null
  if (/[^0-9\s()\-+]/.test(trimmed)) {
    return null;
  }

  // '+' faqat eng boshida bo'lishi mumkin
  const plusIndex = trimmed.indexOf('+');
  if (plusIndex > 0 || (plusIndex === 0 && trimmed.indexOf('+', 1) !== -1)) {
    return null;
  }

  // Faqat raqamlarni ajratib olamiz
  const digits = trimmed.replace(/\D/g, '');

  if (digits.length === 9) {
    return `+998${digits}`;
  }

  if (digits.length === 12 && digits.startsWith('998')) {
    return `+${digits}`;
  }

  return null;
}

/**
 * Telefon raqamini ko'rsatish uchun chiroyli formatga keltiradi:
 * "+998901234567" -> "+998 90 123 45 67"
 * Agar raqam formati noto'g'ri bo'lsa yoki bo'sh bo'lsa, xavfsiz qaytaradi
 */
export function formatPhone(raw: string | null | undefined): string {
  if (!raw) return '';
  const normalized = normalizePhone(raw);
  if (!normalized) return String(raw);

  const code = normalized.slice(4, 6);
  const p1 = normalized.slice(6, 9);
  const p2 = normalized.slice(9, 11);
  const p3 = normalized.slice(11, 13);
  return `+998 ${code} ${p1} ${p2} ${p3}`;
}

/**
 * Berilgan sanani Toshkent vaqtidagi qismlarga ajratadi (UTC+5)
 */
function getTashkentParts(dateInput: Date | string | number) {
  const d = typeof dateInput === 'string' || typeof dateInput === 'number'
    ? new Date(dateInput)
    : dateInput;

  if (isNaN(d.getTime())) {
    throw new Error(`Noto'g'ri sana: ${String(dateInput)}`);
  }

  const tDate = new Date(d.getTime() + TASHKENT_OFFSET_MS);
  return {
    year: tDate.getUTCFullYear(),
    month: String(tDate.getUTCMonth() + 1).padStart(2, '0'),
    day: String(tDate.getUTCDate()).padStart(2, '0'),
    hours: String(tDate.getUTCHours()).padStart(2, '0'),
    minutes: String(tDate.getUTCMinutes()).padStart(2, '0'),
    seconds: String(tDate.getUTCSeconds()).padStart(2, '0'),
  };
}

/**
 * Sanani "DD.MM.YYYY" formatida ko'rsatadi (Toshkent vaqti)
 * Masalan: "2026-11-23T05:00:00Z" -> "23.11.2026"
 */
export function formatDate(dateInput: Date | string | number | null | undefined): string {
  if (!dateInput) return '';
  try {
    const { day, month, year } = getTashkentParts(dateInput);
    return `${day}.${month}.${year}`;
  } catch {
    return '';
  }
}

/**
 * Sanani va vaqtni "DD.MM.YYYY HH:mm" formatida ko'rsatadi (Toshkent vaqti)
 * Masalan: "2026-11-23T05:30:00Z" -> "23.11.2026 10:30"
 */
export function formatDateTime(dateInput: Date | string | number | null | undefined): string {
  if (!dateInput) return '';
  try {
    const { day, month, year, hours, minutes } = getTashkentParts(dateInput);
    return `${day}.${month}.${year} ${hours}:${minutes}`;
  } catch {
    return '';
  }
}

/**
 * Faqat vaqtni "HH:mm" formatida ko'rsatadi (Toshkent vaqti)
 * Masalan: "2026-11-23T05:30:00Z" -> "10:30"
 */
export function formatTime(dateInput: Date | string | number | null | undefined): string {
  if (!dateInput) return '';
  try {
    const { hours, minutes } = getTashkentParts(dateInput);
    return `${hours}:${minutes}`;
  } catch {
    return '';
  }
}

/**
 * 9 ta raqamni "90 123 45 67" ko'rinishida formatlaydi
 */
export function formatLocalDigits(digits: string): string {
  const clean = digits.replace(/\D/g, '').slice(0, 9);
  const parts: string[] = [];

  if (clean.length > 0) parts.push(clean.slice(0, 2));
  if (clean.length > 2) parts.push(clean.slice(2, 5));
  if (clean.length > 5) parts.push(clean.slice(5, 7));
  if (clean.length > 7) parts.push(clean.slice(7, 9));

  return parts.join(' ');
}

/**
 * Kiruvchi matndan to'g'ri 9 xonali lokal qismni ajratib oladi (paste qilinganda +998/998 ni e'tiborga oladi)
 */
export function extractLocalPhoneDigits(input: string): string {
  let digits = input.replace(/\D/g, '');
  if (digits.length > 9 && digits.startsWith('998')) {
    digits = digits.slice(3);
  }
  return digits.slice(0, 9);
}
