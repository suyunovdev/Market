import { describe, expect, it } from 'vitest';
import { AppException } from '../common/errors.js';
import {
  buildOrderDraft,
  type CreateOrderContext,
  type CreateOrderInput,
} from './create-order-rules.js';
import { availableOf, releaseStock, reserveStock } from './order-stock-rules.js';
import type { StorefrontProductRow, StorefrontStore } from './public-store-rules.js';

function product(over: Partial<StorefrontProductRow> & { id: number }): StorefrontProductRow {
  return {
    name: `Tovar ${over.id}`,
    unit: 'PIECE',
    salePrice: 20000,
    costPrice: 15000,
    description: null,
    imageKey: null,
    categoryId: 1,
    isActive: true,
    showOnline: true,
    quantity: 10,
    reserved: 0,
    ...over,
  };
}

const store: StorefrontStore = {
  id: 1,
  name: 'Baraka Market',
  slug: 'baraka',
  status: 'ACTIVE',
  phone: null,
  address: null,
  onlineOrdersEnabled: true,
  onlineBranchId: 1,
  deliveryEnabled: true,
  deliveryFee: 15000,
  minOrderAmount: 50000,
};

const products = new Map<number, StorefrontProductRow>([
  [41, product({ id: 41, name: 'Coca-Cola', salePrice: 12000, costPrice: 9000, quantity: 10 })],
  [42, product({ id: 42, quantity: 3, reserved: 3 })],
  [44, product({ id: 44, showOnline: false, quantity: 20 })],
  [45, product({ id: 45, isActive: false, quantity: 20 })],
  [46, product({ id: 46, unit: 'KG', salePrice: 25000, quantity: 5.5 })],
]);

function ctx(over: Partial<CreateOrderContext> = {}): CreateOrderContext {
  return { store, planAllowsOnlineOrders: true, products, ...over };
}

function input(over: Partial<CreateOrderInput> = {}): CreateOrderInput {
  return {
    customerName: 'Ali Valiyev',
    phone: '+998901234567',
    deliveryType: 'PICKUP',
    items: [{ productId: 41, quantity: 5 }],
    ...over,
  };
}

async function codeOf(fn: () => unknown): Promise<{ code: string; status: number }> {
  try {
    fn();
    expect.unreachable('xato tashlanishi kerak edi');
  } catch (error) {
    expect(error).toBeInstanceOf(AppException);
    return { code: (error as AppException).code, status: (error as AppException).getStatus() };
  }
}

describe('Buyurtma yaratish qoidalari (7.11)', () => {
  it('PICKUP: narx katalogdan nusxa, yetkazib berish narxi 0', () => {
    const draft = buildOrderDraft(input(), ctx());
    expect(draft.subtotal).toBe(60000);
    expect(draft.deliveryFee).toBe(0);
    expect(draft.total).toBe(60000);
    expect(draft.lines).toEqual([
      {
        productId: 41,
        name: 'Coca-Cola',
        unit: 'PIECE',
        price: 12000,
        costPrice: 9000,
        quantity: 5,
      },
    ]);
  });

  it('DELIVERY: manzil bilan deliveryFee qo\'shiladi', () => {
    const draft = buildOrderDraft(
      input({ deliveryType: 'DELIVERY', address: 'Chilonzor, 12-uy' }),
      ctx(),
    );
    expect(draft.deliveryFee).toBe(15000);
    expect(draft.total).toBe(75000);
  });

  it('do\'kon buyurtma qabul qilmasa → 422 ORDERS_DISABLED', async () => {
    const off = await codeOf(() => buildOrderDraft(input(), ctx({ store: { ...store, onlineOrdersEnabled: false } })));
    expect(off).toEqual({ code: 'ORDERS_DISABLED', status: 422 });

    const noPlan = await codeOf(() => buildOrderDraft(input(), ctx({ planAllowsOnlineOrders: false })));
    expect(noPlan.code).toBe('ORDERS_DISABLED');

    const noBranch = await codeOf(() => buildOrderDraft(input(), ctx({ store: { ...store, onlineBranchId: null } })));
    expect(noBranch.code).toBe('ORDERS_DISABLED');
  });

  it('bo\'sh savat → 400 VALIDATION_ERROR', async () => {
    expect(await codeOf(() => buildOrderDraft(input({ items: [] }), ctx()))).toEqual({
      code: 'VALIDATION_ERROR',
      status: 400,
    });
  });

  it('30 qatordan ko\'p → 400; 30 ta qator ruxsat etilgan', async () => {
    const items = Array.from({ length: 31 }, (_, i) => ({ productId: 100 + i, quantity: 1 }));
    expect((await codeOf(() => buildOrderDraft(input({ items }), ctx()))).code).toBe('VALIDATION_ERROR');
    const thirty = Array.from({ length: 30 }, (_, i) => ({ productId: 100 + i, quantity: 1 }));
    // Tovarlar mavjud bo'lmasa keyingi tekshiruvda to'xtaydi — demak qator soni tekshiruvidan O'TDI
    expect((await codeOf(() => buildOrderDraft(input({ items: thirty }), ctx()))).status).toBe(422);
  });

  it('bir tovar ikki marta kelsa → 400 VALIDATION_ERROR', async () => {
    const res = await codeOf(() =>
      buildOrderDraft(
        input({ items: [{ productId: 41, quantity: 2 }, { productId: 41, quantity: 3 }] }),
        ctx(),
      ),
    );
    expect(res.code).toBe('VALIDATION_ERROR');
  });

  it('vitrinada yo\'q tovar (showOnline false, nofaol yoki umuman yo\'q) → 422', async () => {
    for (const productId of [44, 45, 999]) {
      const res = await codeOf(() => buildOrderDraft(input({ items: [{ productId, quantity: 1 }] }), ctx()));
      expect(res.status).toBe(422);
      expect(res.code).toBe('VALIDATION_ERROR');
    }
  });

  it('dona (PIECE) tovar uchun kasr miqdor → 422 INVALID_QUANTITY', async () => {
    const res = await codeOf(() =>
      buildOrderDraft(input({ items: [{ productId: 41, quantity: 1.5 }] }), ctx()),
    );
    expect(res).toEqual({ code: 'INVALID_QUANTITY', status: 422 });
  });

  it('KG tovar uchun 1.5 kg ruxsat etilgan (3 xonagacha kasr)', () => {
    const draft = buildOrderDraft(
      input({ items: [{ productId: 46, quantity: 2.5 }] }),
      ctx(),
    );
    expect(draft.subtotal).toBe(62500);
  });

  it('qoldiq yetmasa (band qilinganlarni hisobga oladi) → 422 INSUFFICIENT_STOCK', async () => {
    try {
      buildOrderDraft(input({ items: [{ productId: 41, quantity: 11 }] }), ctx());
      expect.unreachable();
    } catch (error) {
      expect((error as AppException).code).toBe('INSUFFICIENT_STOCK');
      expect((error as AppException).details).toEqual({
        items: [{ productId: 41, available: 10, requested: 11 }],
      });
    }
    // 42: quantity 3, reserved 3 → bo'sh qoldiq 0
    const res = await codeOf(() =>
      buildOrderDraft(input({ items: [{ productId: 42, quantity: 1 }] }), ctx()),
    );
    expect(res.code).toBe('INSUFFICIENT_STOCK');
  });

  it('minimal summadan kam → 422 MIN_ORDER_AMOUNT', async () => {
    try {
      buildOrderDraft(input({ items: [{ productId: 41, quantity: 2 }] }), ctx());
      expect.unreachable();
    } catch (error) {
      expect((error as AppException).code).toBe('MIN_ORDER_AMOUNT');
      expect((error as AppException).details).toEqual({ minOrderAmount: 50000, subtotal: 24000 });
    }
  });

  it('DELIVERY da manzil yo\'q → 400 VALIDATION_ERROR', async () => {
    const res = await codeOf(() =>
      buildOrderDraft(input({ deliveryType: 'DELIVERY' }), ctx()),
    );
    expect(res).toEqual({ code: 'VALIDATION_ERROR', status: 400 });
  });

  it('yetkazib berish o\'chirilgan do\'konda DELIVERY → 422', async () => {
    const res = await codeOf(() =>
      buildOrderDraft(
        input({ deliveryType: 'DELIVERY', address: 'Chilonzor, 12-uy' }),
        ctx({ store: { ...store, deliveryEnabled: false } }),
      ),
    );
    expect(res.status).toBe(422);
  });

  it('minimal summa 0 bo\'lsa kichik buyurtma ham o\'tadi', () => {
    const draft = buildOrderDraft(
      input({ items: [{ productId: 41, quantity: 1 }] }),
      ctx({ store: { ...store, minOrderAmount: 0 } }),
    );
    expect(draft.total).toBe(12000);
  });
});

describe('Qoldiqni band qilish va bo\'shatish', () => {
  it('reserveStock: reserved oshadi, bo\'sh qoldiq kamayadi', () => {
    const stock = new Map([[41, { quantity: 10, reserved: 0 }]]);
    reserveStock(stock, [{ productId: 41, quantity: 4 }]);
    expect(stock.get(41)).toEqual({ quantity: 10, reserved: 4 });
    expect(availableOf(stock.get(41))).toBe(6);
  });

  it('reserveStock: bo\'sh qoldiq yetmasa 422 va HECH NARSA o\'zgarmaydi', () => {
    const stock = new Map([
      [41, { quantity: 10, reserved: 0 }],
      [42, { quantity: 3, reserved: 3 }],
    ]);
    try {
      reserveStock(stock, [
        { productId: 41, quantity: 2 },
        { productId: 42, quantity: 1 },
      ]);
      expect.unreachable();
    } catch (error) {
      expect((error as AppException).code).toBe('INSUFFICIENT_STOCK');
    }
    expect(stock.get(41)).toEqual({ quantity: 10, reserved: 0 });
    expect(stock.get(42)).toEqual({ quantity: 3, reserved: 3 });
  });

  it('releaseStock: reserved kamayadi', () => {
    const stock = new Map([[41, { quantity: 10, reserved: 4 }]]);
    releaseStock(stock, [{ productId: 41, quantity: 4 }]);
    expect(stock.get(41)).toEqual({ quantity: 10, reserved: 0 });
  });

  it('releaseStock: reserved 0 dan pastga tushmaydi', () => {
    const stock = new Map([[41, { quantity: 10, reserved: 2 }]]);
    releaseStock(stock, [{ productId: 41, quantity: 5 }]);
    expect(stock.get(41)).toEqual({ quantity: 10, reserved: 0 });
  });

  it('reserve → release: reserved yana 0, sotuvdan keyin qoldiq kamayadi', () => {
    const stock = new Map([[41, { quantity: 10, reserved: 0 }]]);
    reserveStock(stock, [{ productId: 41, quantity: 3 }]);
    expect(availableOf(stock.get(41))).toBe(7);
    releaseStock(stock, [{ productId: 41, quantity: 3 }]);
    const row = stock.get(41)!;
    row.quantity -= 3; // sotuv qoldiqni kamaytiradi
    expect(row).toEqual({ quantity: 7, reserved: 0 });
  });
});
