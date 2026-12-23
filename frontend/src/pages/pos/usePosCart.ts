/**
 * Kassa savatchasi hook'i (T-21): holat + localStorage + tanlangan qator.
 * Hisob-kitobning o'zi `cart.ts` da (sof funksiyalar, testlangan).
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  addProduct,
  cartQty,
  cartSubtotal,
  cartTotal,
  isValidCart,
  removeLine,
  setQuantity,
  type CartLine,
  type PosProduct,
} from './cart';

export interface Discount {
  type: 'PERCENT' | 'AMOUNT';
  value: number;
}

const CART_KEY = 'market.pos.cart.v1';
const DISCOUNT_KEY = 'market.pos.discount.v1';

function loadCart(): CartLine[] {
  try {
    const raw = localStorage.getItem(CART_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return isValidCart(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function loadDiscount(): Discount | null {
  try {
    const raw = localStorage.getItem(DISCOUNT_KEY);
    if (!raw) return null;
    const d = JSON.parse(raw) as Discount;
    if ((d.type === 'PERCENT' || d.type === 'AMOUNT') && typeof d.value === 'number') return d;
    return null;
  } catch {
    return null;
  }
}

function save(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // localStorage to'lgan yoki o'chirilgan bo'lsa — savatcha xotirada qoladi
  }
}

export function usePosCart() {
  const [lines, setLines] = useState<CartLine[]>(loadCart);
  const [discount, setDiscountState] = useState<Discount | null>(loadDiscount);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  useEffect(() => {
    save(CART_KEY, lines);
  }, [lines]);

  useEffect(() => {
    save(DISCOUNT_KEY, discount);
  }, [discount]);

  const add = useCallback((product: PosProduct, quantity = 1) => {
    setLines((prev) => addProduct(prev, product, quantity));
    setSelectedId(product.id);
  }, []);

  const setQty = useCallback((productId: number, quantity: number) => {
    setLines((prev) => setQuantity(prev, productId, quantity));
  }, []);

  const remove = useCallback((productId: number) => {
    setLines((prev) => removeLine(prev, productId));
    setSelectedId((cur) => (cur === productId ? null : cur));
  }, []);

  const clear = useCallback(() => {
    setLines([]);
    setDiscountState(null);
    setSelectedId(null);
  }, []);

  const setDiscount = useCallback((next: Discount | null) => {
    setDiscountState(next && next.value > 0 ? next : null);
  }, []);

  /** Tanlangan qatorni Δ ga o'zgartiradi (+ / − tugmalari uchun). */
  const stepQty = useCallback(
    (productId: number, delta: number) => {
      setLines((prev) => {
        const line = prev.find((l) => l.productId === productId);
        if (!line) return prev;
        return setQuantity(prev, productId, line.quantity + delta);
      });
    },
    [],
  );

  const subtotal = useMemo(() => cartSubtotal(lines), [lines]);
  const total = useMemo(() => cartTotal(lines, discount), [lines, discount]);
  const qty = useMemo(() => cartQty(lines), [lines]);
  const selectedLine = useMemo(
    () => lines.find((l) => l.productId === selectedId) ?? null,
    [lines, selectedId],
  );

  return {
    lines,
    discount,
    selectedId,
    selectedLine,
    subtotal,
    total,
    qty,
    setSelectedId,
    add,
    setQty,
    stepQty,
    remove,
    clear,
    setDiscount,
  };
}
