/**
 * Tarif muddatini uzaytirish qoidasi (docs/arxitektura.md, 7.2-bo'lim):
 * `planExpiresAt = max(hozir, eski muddat) + N oy`.
 * Shunda oldindan to'langan qolgan kunlar yo'qolmaydi.
 */
export function calculateExtendedExpiry(
  currentExpiresAt: Date | null,
  months: number,
  now: Date = new Date(),
): Date {
  const baseTime =
    currentExpiresAt && currentExpiresAt.getTime() > now.getTime()
      ? currentExpiresAt.getTime()
      : now.getTime();
  const result = new Date(baseTime);
  result.setUTCMonth(result.getUTCMonth() + months);
  return result;
}
