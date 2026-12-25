import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';

/**
 * Rasm turini fayl nomidan emas, birinchi baytlardan aniqlash (TZ T-44).
 * "Sehrli raqamlar" (magic bytes) — har bir fayl formatining boshidagi o'zgarmas baytlar:
 *   JPEG: FF D8 FF
 *   PNG:  89 50 4E 47
 *   WEBP: "RIFF" + 4 bayt uzunlik + "WEBP"
 * Fayl nomi (.jpg) yolg'on bo'lishi mumkin — shuning uchun nomga ishonmaymiz.
 */
export type ImageType = 'jpg' | 'png' | 'webp';

const JPEG_MAGIC = [0xff, 0xd8, 0xff];
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47];
const RIFF_MAGIC = [0x52, 0x49, 0x46, 0x46]; // "RIFF"
const WEBP_MAGIC = [0x57, 0x45, 0x42, 0x50]; // "WEBP"

function startsWith(bytes: Uint8Array, magic: number[], offset = 0): boolean {
  if (bytes.length < offset + magic.length) return false;
  for (let i = 0; i < magic.length; i++) {
    if (bytes[offset + i] !== magic[i]) return false;
  }
  return true;
}

/** Faylning birinchi baytlariga qarab turini qaytaradi; tanish bo'lmasa — null. */
export function detectImageType(bytes: Uint8Array): ImageType | null {
  if (startsWith(bytes, JPEG_MAGIC)) return 'jpg';
  if (startsWith(bytes, PNG_MAGIC)) return 'png';
  // WEBP da "RIFF" dan keyin 4 bayt (fayl uzunligi) turadi, "WEBP" esa 8-baytdan boshlanadi.
  if (startsWith(bytes, RIFF_MAGIC) && startsWith(bytes, WEBP_MAGIC, 8)) return 'webp';
  return null;
}

/** Rasm bo'lmasa — 415 FILE_TYPE_NOT_ALLOWED (api.md 2-bo'lim). */
export function assertImageType(bytes: Uint8Array): ImageType {
  const type = detectImageType(bytes);
  if (!type) {
    throw new AppException(
      ErrorCode.FILE_TYPE_NOT_ALLOWED,
      HttpStatus.UNSUPPORTED_MEDIA_TYPE,
      'Faqat JPEG, PNG yoki WEBP rasm qabul qilinadi',
    );
  }
  return type;
}

/**
 * GET /api/public/images/:key uchun kalit tekshiruvi.
 * Faqat kichik harfli hex + chiziqcha va ruxsat etilgan kengaytma: "a1b2....-....jpg".
 * Boshqa hech narsa (../, /, \, katta harf) — yo'l bilan hujumdan himoya.
 */
const IMAGE_KEY_RE = /^[a-f0-9-]+\.(jpg|png|webp)$/;

export function isValidImageKey(key: string): boolean {
  return IMAGE_KEY_RE.test(key);
}
