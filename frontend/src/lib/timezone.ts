import { APP_TZ } from './dayjs';

/** Brauzer vaqt zonasi Toshkent (Asia/Tashkent) bilan bir xilmi. */
export function isTashkentTimezone(
  tz: string | undefined = Intl.DateTimeFormat().resolvedOptions().timeZone,
): boolean {
  return tz === APP_TZ || tz === 'Asia/Samarkand';
}
