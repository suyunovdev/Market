/**
 * O'rtacha tannarx (arxitektura.md 7.4, TZ T-27).
 * Faqat kirim o'tkazilganda chaqiriladi. Natija — butun son (tiyin emas, so'm).
 *
 *   eski = hamma filiallardagi qoldiq; eski <= 0 bo'lsa — yangi tannarx = kirim narxi
 *   yangi = round((eski × eskiTannarx + kirimMiqdori × kirimNarxi) / (eski + kirimMiqdori))
 */
export function newAverageCost(
  oldQuantity: number,
  oldCost: number,
  incomingQuantity: number,
  incomingCost: number,
): number {
  if (oldQuantity <= 0) return Math.round(incomingCost);
  const total = oldQuantity + incomingQuantity;
  if (total <= 0) return Math.round(incomingCost);
  return Math.round(
    (oldQuantity * oldCost + incomingQuantity * incomingCost) / total,
  );
}
