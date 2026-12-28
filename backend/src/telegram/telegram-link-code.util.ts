import crypto from 'node:crypto';

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const LINK_CODE_LENGTH = 8;
export const LINK_CODE_TTL_MS = 10 * 60 * 1000;

/**
 * 8 belgili bir martalik tasodifiy bog'lash kodi yaratadi (o'xshash 0/O/1/I belgilarsiz).
 */
export function generateLinkCode(): string {
  const bytes = crypto.randomBytes(LINK_CODE_LENGTH);
  let code = '';
  for (let i = 0; i < LINK_CODE_LENGTH; i++) {
    code += CODE_ALPHABET[bytes[i] % CODE_ALPHABET.length];
  }
  return code;
}

/**
 * Bazada ochiq kod emas, faqat SHA-256 xeshi saqlanadi.
 */
export function hashLinkCode(code: string): string {
  return crypto.createHash('sha256').update(code).digest('hex');
}

/**
 * Bog'lash kodi muddati o'tmagan va hali ishlatilmaganini tekshiradi.
 */
export function isLinkCodeValid(
  record: { expiresAt: Date; usedAt: Date | null },
  now: Date = new Date(),
): boolean {
  if (record.usedAt !== null) {
    return false;
  }
  return record.expiresAt.getTime() > now.getTime();
}

export function buildTelegramStartLink(botUsername: string, payload: string): string {
  const cleanUsername = botUsername.replace(/^@/, '');
  return `https://t.me/${cleanUsername}?start=${payload}`;
}
