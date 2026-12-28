import crypto from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { verifyTelegramInitData } from './telegram-init-data.js';
import {
  buildTelegramStartLink,
  generateLinkCode,
  hashLinkCode,
  isLinkCodeValid,
  LINK_CODE_LENGTH,
} from './telegram-link-code.util.js';
import { NotificationsService } from './notifications.service.js';

function signInitData(params: Record<string, string>, botToken: string): string {
  const sorted = Object.entries(params)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join('\n');
  const secretKey = crypto.createHmac('sha256', 'WebAppData').update(botToken).digest();
  const hash = crypto.createHmac('sha256', secretKey).update(sorted).digest('hex');
  const search = new URLSearchParams({ ...params, hash });
  return search.toString();
}

describe('verifyTelegramInitData', () => {
  const botToken = 'unit-test-dummy-bot-secret';
  const nowMs = Date.UTC(2026, 11, 28, 12, 0, 0);
  const nowSec = Math.floor(nowMs / 1000);

  it('to‘g‘ri imzo bilan telegramUserId qaytaradi', () => {
    const initData = signInitData(
      {
        auth_date: String(nowSec - 60),
        query_id: 'AAHdF6IQAAAAAN0XohDhrOrc',
        user: JSON.stringify({ id: 987654321, first_name: 'Test' }),
      },
      botToken,
    );

    expect(verifyTelegramInitData(initData, botToken, { nowMs })).toEqual({
      telegramUserId: '987654321',
    });
  });

  it('buzilgan ma‘lumotni rad etadi', () => {
    const initData = signInitData(
      {
        auth_date: String(nowSec - 30),
        user: JSON.stringify({ id: 12345 }),
      },
      botToken,
    );
    const tampered = initData.replace('12345', '99999');
    expect(verifyTelegramInitData(tampered, botToken, { nowMs })).toBeNull();
  });

  it('boshqa bot tokeni bilan imzolangan ma‘lumotni rad etadi', () => {
    const initData = signInitData(
      {
        auth_date: String(nowSec - 30),
        user: JSON.stringify({ id: 12345 }),
      },
      'other-dummy-bot-secret',
    );
    expect(verifyTelegramInitData(initData, botToken, { nowMs })).toBeNull();
  });

  it('24 soatdan eski auth_date ni rad etadi', () => {
    const initData = signInitData(
      {
        auth_date: String(nowSec - 24 * 60 * 60 - 10),
        user: JSON.stringify({ id: 12345 }),
      },
      botToken,
    );
    expect(verifyTelegramInitData(initData, botToken, { nowMs })).toBeNull();
  });

  it('bo‘sh token, noto‘g‘ri hash yoki user yo‘qligida null qaytaradi', () => {
    const valid = signInitData(
      { auth_date: String(nowSec), user: JSON.stringify({ id: 1 }) },
      botToken,
    );
    expect(verifyTelegramInitData(valid, '', { nowMs })).toBeNull();
    expect(verifyTelegramInitData('', botToken, { nowMs })).toBeNull();
    expect(verifyTelegramInitData('auth_date=123&hash=nothex', botToken, { nowMs })).toBeNull();

    const noUser = signInitData({ auth_date: String(nowSec) }, botToken);
    expect(verifyTelegramInitData(noUser, botToken, { nowMs })).toBeNull();
  });
});

describe('telegram link code helpers', () => {
  it('8 belgili tasodifiy kod yaratadi va SHA-256 xeshlaydi', () => {
    const code1 = generateLinkCode();
    const code2 = generateLinkCode();
    expect(code1).toHaveLength(LINK_CODE_LENGTH);
    expect(code2).toHaveLength(LINK_CODE_LENGTH);
    expect(hashLinkCode(code1)).toHaveLength(64);
    expect(hashLinkCode(code1)).toBe(hashLinkCode(code1));
  });

  it('muddati o‘tgan yoki ishlatilgan kodni rad etadi', () => {
    const now = new Date('2026-12-28T12:00:00.000Z');
    const future = new Date('2026-12-28T12:05:00.000Z');
    const past = new Date('2026-12-28T11:55:00.000Z');

    expect(isLinkCodeValid({ expiresAt: future, usedAt: null }, now)).toBe(true);
    expect(isLinkCodeValid({ expiresAt: past, usedAt: null }, now)).toBe(false);
    expect(isLinkCodeValid({ expiresAt: future, usedAt: now }, now)).toBe(false);
  });

  it('deep-link havolasini to‘g‘ri tuzadi', () => {
    expect(buildTelegramStartLink('@market_bot', 's_demo-market')).toBe(
      'https://t.me/market_bot?start=s_demo-market',
    );
  });
});

describe('NotificationsService stub', () => {
  it('xabar stublari xatosiz ishlaydi', async () => {
    const service = new NotificationsService();
    await expect(service.notifyNewOrder(1)).resolves.toBeUndefined();
    await expect(service.notifyOrderStatus(1)).resolves.toBeUndefined();
  });
});
