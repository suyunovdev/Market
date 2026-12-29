import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { isValidImageKey, type ImageType } from './image-type.js';

/**
 * T-44: rasmni diskka saqlash (arxitektura.md 7.3).
 * Fayl manzili: `<UPLOAD_DIR>/products/<uuid>.<ext>`.
 * Bu fayl bazaga tegmaydi — faqat papka va fayllar bilan ishlaydi.
 */
const PRODUCTS_DIR = 'products';

/** Rasm hajmi chegaradan katta bo'lsa — 413 FILE_TOO_LARGE (api.md 2-bo'lim). */
export function assertImageSize(bytes: Uint8Array | number, maxMb: number): void {
  const size = typeof bytes === 'number' ? bytes : bytes.length;
  if (size > maxMb * 1024 * 1024) {
    throw new AppException(
      ErrorCode.FILE_TOO_LARGE,
      HttpStatus.PAYLOAD_TOO_LARGE,
      `Rasm hajmi ${maxMb} MB dan oshmasligi kerak`,
    );
  }
}

/** Yangi kalit: tasodifiy uuid + kengaytma (masalan `3f2a...-....png`). */
export function newImageKey(type: ImageType): string {
  return `${randomUUID()}.${type}`;
}

/** Kalitdan to'liq fayl manzilini yasaydi. Kalit noto'g'ri bo'lsa — null (yo'l hujumidan himoya). */
export function imagePath(uploadDir: string, key: string): string | null {
  if (!isValidImageKey(key)) return null;
  return join(uploadDir, PRODUCTS_DIR, key);
}

/** Rasmni `products/` papkasiga yozadi va uning kalitini qaytaradi. */
export async function saveProductImage(
  uploadDir: string,
  bytes: Buffer,
  type: ImageType,
): Promise<string> {
  const dir = join(uploadDir, PRODUCTS_DIR);
  await mkdir(dir, { recursive: true });
  const key = newImageKey(type);
  await writeFile(join(dir, key), bytes);
  return key;
}

/** Eski rasmni diskdan o'chiradi. Fayl yo'q bo'lsa ham xato bermaydi. */
export async function removeProductImage(uploadDir: string, key: string): Promise<void> {
  const path = imagePath(uploadDir, key);
  if (!path) return;
  await rm(path, { force: true });
}

/** Rasmni diskdan o'qiydi; fayl yo'q bo'lsa — null. */
export async function readProductImage(uploadDir: string, key: string): Promise<Buffer | null> {
  const path = imagePath(uploadDir, key);
  if (!path) return null;
  try {
    return await readFile(path);
  } catch {
    return null;
  }
}
