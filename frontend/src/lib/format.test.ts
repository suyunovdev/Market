import { describe, expect, it } from 'vitest';
import {
  extractLocalPhoneDigits,
  formatDate,
  formatDateTime,
  formatMoney,
  formatPhone,
  formatQty,
  formatTime,
  normalizePhone,
} from './format';

describe('formatMoney', () => {
  it('pul miqdorini mingliklarga ajratib formatlaydi', () => {
    expect(formatMoney(350000)).toBe("350 000 so'm");
    expect(formatMoney(1000000)).toBe("1 000 000 so'm");
    expect(formatMoney(5000)).toBe("5 000 so'm");
    expect(formatMoney(500)).toBe("500 so'm");
  });

  it('chegaraviy test: nol va manfiy summalarni (qaytarish / refund) to\'g\'ri formatlaydi', () => {
    expect(formatMoney(0)).toBe("0 so'm");
    expect(formatMoney(-50000)).toBe("-50 000 so'm");
    expect(formatMoney(-1500000)).toBe("-1 500 000 so'm");
  });

  it('noto\'g\'ri qiymatlarda xavfsiz nol qaytaradi', () => {
    expect(formatMoney(NaN)).toBe("0 so'm");
  });
});

describe('normalizePhone (TZ T-18 dagi 8 ta qat\'iy holat)', () => {
  // 1. Probel bilan 9 ta raqam
  it('1. "90 123 45 67" -> "+998901234567"', () => {
    expect(normalizePhone('90 123 45 67')).toBe('+998901234567');
  });

  // 2. Probelsiz 9 ta raqam
  it('2. "901234567" -> "+998901234567"', () => {
    expect(normalizePhone('901234567')).toBe('+998901234567');
  });

  // 3. 998 bilan 12 ta raqam
  it('3. "998901234567" -> "+998901234567"', () => {
    expect(normalizePhone('998901234567')).toBe('+998901234567');
  });

  // 4. Qavslar va chiziqchalar bilan +998 formati
  it('4. "+998 (90) 123-45-67" -> "+998901234567"', () => {
    expect(normalizePhone('+998 (90) 123-45-67')).toBe('+998901234567');
  });

  // 5. Bo'sh qiymat -> null
  it('5. bo\'sh yoki probelli qiymat -> null', () => {
    expect(normalizePhone('')).toBeNull();
    expect(normalizePhone('   ')).toBeNull();
    expect(normalizePhone(null)).toBeNull();
    expect(normalizePhone(undefined)).toBeNull();
  });

  // 6. Harf qatnashgan xato kiritish -> null (jimgina tashlab yuborilmaydi)
  it('6. harfli xato raqam ("90abc1234567", "telefon") -> null', () => {
    expect(normalizePhone('90abc1234567')).toBeNull();
    expect(normalizePhone('telefon')).toBeNull();
    expect(normalizePhone('+99890123456a')).toBeNull();
  });

  // 7. 8 ta raqam (kam raqam) -> null
  it('7. 8 ta raqam ("90123456") -> null', () => {
    expect(normalizePhone('90123456')).toBeNull();
  });

  // 8. 13 ta raqam (ortiqcha raqam) -> null
  it('8. 13 ta raqam ("9989012345678") -> null', () => {
    expect(normalizePhone('9989012345678')).toBeNull();
  });

  it('boshqa davlat kodi yoki xato formati -> null', () => {
    expect(normalizePhone('+79991234567')).toBeNull();
    expect(normalizePhone('12345')).toBeNull();
  });
});

describe('formatPhone', () => {
  it('telefon raqamini +998 XX XXX XX XX ko\'rinishiga keltiradi', () => {
    expect(formatPhone('+998901234567')).toBe('+998 90 123 45 67');
    expect(formatPhone('901234567')).toBe('+998 90 123 45 67');
    expect(formatPhone('998931112233')).toBe('+998 93 111 22 33');
  });

  it('bo\'sh yoki noto\'g\'ri qiymat kelsa xavfsiz ishlaydi', () => {
    expect(formatPhone('')).toBe('');
    expect(formatPhone(null)).toBe('');
    expect(formatPhone('90abc1234567')).toBe('90abc1234567');
  });
});

describe('Vaqt formatlash (Toshkent vaqti UTC+5)', () => {
  // 2026-12-03T05:30:00.000Z -> Toshkentda 2026-12-03 10:30
  const isoUtcMorning = '2026-12-03T05:30:00.000Z';

  // 2026-12-03T20:00:00.000Z -> Toshkentda 2026-12-04 01:00 (kun almashadi)
  const isoUtcNight = '2026-12-03T20:00:00.000Z';

  it('formatDate Toshkent sanasini DD.MM.YYYY formatida qaytaradi', () => {
    expect(formatDate(isoUtcMorning)).toBe('03.12.2026');
    expect(formatDate(isoUtcNight)).toBe('04.12.2026');
    expect(formatDate(null)).toBe('');
    expect(formatDate(undefined)).toBe('');
  });

  it('formatDateTime Toshkent sanasi va vaqtini qaytaradi', () => {
    expect(formatDateTime(isoUtcMorning)).toBe('03.12.2026 10:30');
    expect(formatDateTime(isoUtcNight)).toBe('04.12.2026 01:00');
    expect(formatDateTime(null)).toBe('');
    expect(formatDateTime(undefined)).toBe('');
  });

  it('formatTime faqat Toshkent vaqtini HH:mm qaytaradi', () => {
    expect(formatTime(isoUtcMorning)).toBe('10:30');
    expect(formatTime(isoUtcNight)).toBe('01:00');
    expect(formatTime(null)).toBe('');
    expect(formatTime(undefined)).toBe('');
  });
});

describe('formatQty', () => {
  it('miqdorni birlikka qarab formatlaydi (dona — butun, kg/l/m — vergul bilan)', () => {
    expect(formatQty(1.25, 'KG')).toBe('1,25 kg');
    expect(formatQty(1.25, 'LITER')).toBe('1,25 l');
    expect(formatQty(2.5, 'METER')).toBe('2,5 m');
    expect(formatQty(3, 'PIECE')).toBe('3 dona');
    expect(formatQty(2.0, 'KG')).toBe('2 kg');
    expect(formatQty(1.23456, 'KG')).toBe('1,235 kg');
    expect(formatQty(Number.NaN, 'KG')).toBe('0 kg');
  });
});

describe('PhoneInput yordamchi funksiyalari (paste tekshiruvi)', () => {
  it('paste qilingan +998 prefiksli raqamlarni to\'g\'ri ajratib oladi (+998998901234 kabi xatolik bo\'lmaydi)', () => {
    expect(extractLocalPhoneDigits('+998 90 123 45 67')).toBe('901234567');
    expect(extractLocalPhoneDigits('998901234567')).toBe('901234567');
    expect(extractLocalPhoneDigits('+998901234567')).toBe('901234567');
    expect(extractLocalPhoneDigits('901234567')).toBe('901234567');
    expect(extractLocalPhoneDigits('+998 (93) 555-44-33')).toBe('935554433');
    expect(extractLocalPhoneDigits('90 123 45 67')).toBe('901234567');
  });
});
