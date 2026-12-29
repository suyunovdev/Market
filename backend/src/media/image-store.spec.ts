import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  assertImageSize,
  imagePath,
  newImageKey,
  readProductImage,
  removeProductImage,
  saveProductImage,
} from './image-store.js';

/** PNG baytlari boshidagi "magic bytes" — 89 50 4E 47. */
const PNG_BYTES = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

describe('image-store', () => {
  let dir: string;

  beforeEach(async () => {
    dir = await mkdtemp(join(tmpdir(), 'market-img-'));
  });

  afterEach(async () => {
    await rm(dir, { recursive: true, force: true });
  });

  it('yangi kalit uuid va kengaytmadan iborat', () => {
    expect(newImageKey('png')).toMatch(/^[a-f0-9-]+\.png$/);
  });

  it("rasm saqlanadi, o'qiladi va o'chiriladi", async () => {
    const key = await saveProductImage(dir, PNG_BYTES, 'png');
    expect(await readProductImage(dir, key)).toEqual(PNG_BYTES);

    await removeProductImage(dir, key);
    expect(await readProductImage(dir, key)).toBeNull();
  });

  it("yo'l bilan hujum kaliti rad etiladi", async () => {
    expect(imagePath(dir, '../../secret.txt')).toBeNull();
    expect(await readProductImage(dir, '../secret.txt')).toBeNull();
  });

  it("katta hajm 413 FILE_TOO_LARGE beradi", () => {
    expect(() => assertImageSize(1024, 1)).not.toThrow();
    expect(() => assertImageSize(2 * 1024 * 1024, 1)).toThrow(/1 MB/);
  });
});
