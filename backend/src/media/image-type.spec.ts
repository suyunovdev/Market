import { describe, expect, it } from 'vitest';
import { AppException, ErrorCode } from '../common/errors.js';
import { assertImageType, detectImageType, isValidImageKey } from './image-type.js';

const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10]);
const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const webp = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([0x24, 0x00, 0x00, 0x00]),
  Buffer.from('WEBP'),
  Buffer.from([0x56, 0x50, 0x38]),
]);
const pdf = Buffer.from('%PDF-1.7');

describe('Rasm turini baytlardan aniqlash', () => {
  it('JPEG, PNG va WEBP ni taniydi', () => {
    expect(detectImageType(jpeg)).toBe('jpg');
    expect(detectImageType(png)).toBe('png');
    expect(detectImageType(webp)).toBe('webp');
  });

  it('.jpg nomli PDF fayl rasm emas — 415 FILE_TYPE_NOT_ALLOWED', () => {
    expect(detectImageType(pdf)).toBeNull();
    try {
      assertImageType(pdf);
      expect.unreachable('xato chiqishi kerak edi');
    } catch (error) {
      expect(error).toBeInstanceOf(AppException);
      expect((error as AppException).getStatus()).toBe(415);
      expect((error as AppException).code).toBe(ErrorCode.FILE_TYPE_NOT_ALLOWED);
    }
  });

  it('RIFF bilan boshlangan, lekin WEBP bo\'lmagan fayl (masalan WAV) rad etiladi', () => {
    const wav = Buffer.concat([Buffer.from('RIFF'), Buffer.from([0, 0, 0, 0]), Buffer.from('WAVE')]);
    expect(detectImageType(wav)).toBeNull();
  });

  it('juda qisqa yoki bo\'sh fayl rad etiladi', () => {
    expect(detectImageType(new Uint8Array())).toBeNull();
    expect(detectImageType(Buffer.from([0xff, 0xd8]))).toBeNull();
  });
});

describe('Rasm kaliti tekshiruvi', () => {
  it('hex uuid va ruxsat etilgan kengaytmani qabul qiladi', () => {
    expect(isValidImageKey('3f2a9c1e-8b4d-4a6f-9c2e-1d2f3a4b5c6d.jpg')).toBe(true);
    expect(isValidImageKey('abc123.png')).toBe(true);
    expect(isValidImageKey('ABC123.webp')).toBe(false);
  });

  it('yo\'l bilan hujumga urinishlarni rad etadi', () => {
    expect(isValidImageKey('../secret.jpg')).toBe(false);
    expect(isValidImageKey('a/b.jpg')).toBe(false);
    expect(isValidImageKey('a\\b.jpg')).toBe(false);
    expect(isValidImageKey('rasm.jpg.exe')).toBe(false);
    expect(isValidImageKey('rasm.gif')).toBe(false);
  });
});
