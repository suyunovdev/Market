/**
 * Kassa savatchasi hisobi (T-21) — React'siz sof funksiyalar.
 * Shu sababli vitest'da oson test qilinadi (usePosCart hook shularni chaqiradi).
 *
 * Qoidalar:
 * - Miqdor 3 xonagacha kasr bo'lishi mumkin (kg: 1.250).
 * - Qator summasi = narx × miqdor, butun so'mga yaxlitlanadi.
 * - Sotuv chegarasidan oshgan miqdor saqlanmaydi (available dan oshmaydi).
 */

export type Unit = 'PIECE' | 'KG' | 'LITER' | 'METER';

/** api.md 4.5 dagi PosProduct shakli (T-33 kontrakti kelgach shu bilan solishtiriladi). */
export interface PosProduct {
  id: number;
  name: string;
  barcode: string | null;
  unit: Unit;
  salePrice: number;
  categoryId: number | null;
  available: number;
  imageUrl: string | null;
}

export interface CartLine {
  productId: number;
  name: string;
  unit: Unit;
  unitPrice: number;
  quantity: number;
  /** Savatchaga qo'shilgan paytdagi qoldiq — chegara uchun. */
  available: number;
}

/** Sotuv birligi dona emasmi? (kg, litr, metr — miqdorni qo'lda kiritamiz) */
export function isWeighable(unit: Unit): boolean {
  return unit !== 'PIECE';
}

/** Miqdorni 3 xonagacha kasrga yaxlitlaydi: 1.2504 -> 1.25 */
export function roundQty(qty: number): number {
  return Math.round(qty * 1000) / 1000;
}

/** Bitta qator summasi (butun so'm). */
export function lineAmount(line: CartLine): number {
  return Math.round(line.unitPrice * line.quantity);
}

/** Savatchaning tovar summasi (chegirmasiz). */
export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + lineAmount(line), 0);
}

/** Savatchadagi jami dona/kg soni (header'dagi "3 ta tovar" uchun). */
export function cartQty(lines: CartLine[]): number {
  return roundQty(lines.reduce((sum, line) => sum + line.quantity, 0));
}

/**
 * Mahsulotni savatchaga qo'shadi.
 * - Dona: darhol quantity (odatda 1) qo'shiladi.
 * - Kg: quantity — qo'lda kiritilgan miqdor (masalan 1.25).
 * - Allaqachon bo'lsa — miqdori ustiga qo'shiladi.
 * - Qoldiqdan (available) oshib ketmaydi; qoldiq 0 bo'lsa qo'shilmaydi.
 */
export function addProduct(lines: CartLine[], product: PosProduct, quantity = 1): CartLine[] {
  const qty = roundQty(quantity);
  if (qty <= 0 || product.available <= 0) return lines;

  const existing = lines.find((l) => l.productId === product.id);
  if (existing) {
    return lines.map((l) =>
      l.productId === product.id
        ? { ...l, quantity: Math.min(roundQty(l.quantity + qty), product.available) }
        : l,
    );
  }

  return [
    ...lines,
    {
      productId: product.id,
      name: product.name,
      unit: product.unit,
      unitPrice: product.salePrice,
      quantity: Math.min(qty, product.available),
      available: product.available,
    },
  ];
}

/**
 * Qator miqdorini o'rnatadi (qo'lda kiritish, − / +).
 * 0 yoki manfiy bo'lsa — qator o'chiriladi.
 * Qoldiqdan oshsa — qoldiq bilan cheklanadi.
 */
export function setQuantity(lines: CartLine[], productId: number, quantity: number): CartLine[] {
  const qty = roundQty(quantity);
  if (qty <= 0) return removeLine(lines, productId);

  return lines.map((l) =>
    l.productId === productId ? { ...l, quantity: Math.min(qty, l.available) } : l,
  );
}

/** Qatorni o'chiradi. */
export function removeLine(lines: CartLine[], productId: number): CartLine[] {
  return lines.filter((l) => l.productId !== productId);
}

/** Chegirma summasi: foiz (0..100) yoki qat'iy summa; jamidan oshmaydi. */
export function discountAmount(
  subtotal: number,
  discount: { type: 'PERCENT' | 'AMOUNT'; value: number } | null,
): number {
  if (!discount || discount.value <= 0 || subtotal <= 0) return 0;

  const amount =
    discount.type === 'PERCENT'
      ? Math.round((subtotal * Math.min(discount.value, 100)) / 100)
      : Math.round(discount.value);

  return Math.min(Math.max(amount, 0), subtotal);
}

/** Yakuniy to'lanadigan summa. */
export function cartTotal(
  lines: CartLine[],
  discount: { type: 'PERCENT' | 'AMOUNT'; value: number } | null = null,
): number {
  const subtotal = cartSubtotal(lines);
  return subtotal - discountAmount(subtotal, discount);
}

/** localStorage dan o'qishda savatcha buzilmaganini tekshiradi. */
export function isValidCart(value: unknown): value is CartLine[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (l) =>
      l &&
      typeof l.productId === 'number' &&
      typeof l.name === 'string' &&
      typeof l.unitPrice === 'number' &&
      typeof l.quantity === 'number' &&
      l.quantity > 0,
  );
}
