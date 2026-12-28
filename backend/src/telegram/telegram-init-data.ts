import crypto from 'node:crypto';

export interface VerifiedInitData {
  telegramUserId: string;
}

const DEFAULT_MAX_AGE_SECONDS = 24 * 60 * 60;
const HEX_SHA256_REGEX = /^[0-9a-f]{64}$/i;

/**
 * Telegram Mini App `initData` imzosini tekshiradi (docs/arxitektura.md, 7.12-bo'lim).
 * Algoritm: secret = HMAC_SHA256("WebAppData", botToken), solishtiruv — `timingSafeEqual`.
 * Logga `initData` yoki `botToken` hech qachon yozilmaydi.
 */
export function verifyTelegramInitData(
  initData: string,
  botToken: string,
  options?: { nowMs?: number; maxAgeSeconds?: number },
): VerifiedInitData | null {
  if (!initData || !botToken) {
    return null;
  }

  const params = new URLSearchParams(initData);
  const hash = params.get('hash');
  if (!hash || !HEX_SHA256_REGEX.test(hash)) {
    return null;
  }

  const authDateRaw = params.get('auth_date');
  if (!authDateRaw || !/^\d+$/.test(authDateRaw)) {
    return null;
  }
  const authDate = Number(authDateRaw);
  const nowSeconds = Math.floor((options?.nowMs ?? Date.now()) / 1000);
  const maxAgeSeconds = options?.maxAgeSeconds ?? DEFAULT_MAX_AGE_SECONDS;
  if (!Number.isSafeInteger(authDate) || authDate <= 0) {
    return null;
  }
  if (nowSeconds - authDate > maxAgeSeconds || authDate - nowSeconds > 60) {
    return null;
  }

  const pairs: string[] = [];
  for (const [key, value] of params.entries()) {
    if (key !== 'hash') {
      pairs.push(`${key}=${value}`);
    }
  }
  pairs.sort();
  const dataCheckString = pairs.join('\n');

  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const expectedHash = crypto.createHmac('sha256', secretKey).update(dataCheckString).digest();
  const receivedHash = Buffer.from(hash, 'hex');

  if (expectedHash.length !== receivedHash.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(expectedHash, receivedHash)) {
    return null;
  }

  const userRaw = params.get('user');
  if (!userRaw) {
    return null;
  }

  try {
    const parsed: unknown = JSON.parse(userRaw);
    if (
      typeof parsed !== 'object' ||
      parsed === null ||
      !('id' in parsed) ||
      typeof parsed.id !== 'number' ||
      !Number.isSafeInteger(parsed.id) ||
      parsed.id <= 0
    ) {
      return null;
    }
    return { telegramUserId: String(parsed.id) };
  } catch {
    return null;
  }
}
