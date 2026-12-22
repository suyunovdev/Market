import { HttpStatus } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { assertQuantityValid } from '../catalog/quantity.js';
import { Unit } from '../catalog/dto/index.js';
import {
  availableQty,
  isPublicProduct,
  storeAcceptsOrders,
  type StorefrontProductRow,
  type StorefrontStore,
} from './public-store-rules.js';

/**
 * T-59: vitrinadan buyurtma yaratish qoidalari — arxitektura.md 7.11.
 * Tekshiruv tartibi TZ dagidek: buyurtma qabul qilinishi → tovarlar → miqdor →
 * bo'sh qoldiq → narxlar → minimal summa → yetkazib berish → jami.
 */

export type DeliveryType = 'PICKUP' | 'DELIVERY';

export interface CreateOrderInput {
  customerName: string;
  phone: string;
  deliveryType: DeliveryType;
  address?: string;
  note?: string;
  items: { productId: number; quantity: number }[];
  telegramInitData?: string;
}

/** Buyurtma qatori: narx va tannarx katalogdan NUSXA olinadi (keyin narx o'zgarsa buyurtmaga ta'sir qilmaydi). */
export interface OrderLine {
  productId: number;
  name: string;
  unit: string;
  price: number;
  costPrice: number;
  quantity: number;
}

export interface OrderDraft {
  lines: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
}

export interface CreateOrderContext {
  store: StorefrontStore;
  planAllowsOnlineOrders: boolean;
  /** Do'konning tovarlari (id bo'yicha) va onlayn filialdagi qoldiq. */
  products: ReadonlyMap<number, StorefrontProductRow>;
}

export const MAX_ORDER_LINES = 30;

function validationError(message: string, details?: unknown): AppException {
  return new AppException(ErrorCode.VALIDATION_ERROR, HttpStatus.BAD_REQUEST, message, details);
}

/** 7.11 tartibi bilan tekshiradi va buyurtma qoralamasini qaytaradi. */
export function buildOrderDraft(input: CreateOrderInput, ctx: CreateOrderContext): OrderDraft {
  const { store } = ctx;

  // 1. Do'kon buyurtma qabul qiladimi (sozlama + tarif + onlayn filial).
  if (!storeAcceptsOrders(store, ctx.planAllowsOnlineOrders)) {
    throw new AppException(
      ErrorCode.ORDERS_DISABLED,
      HttpStatus.UNPROCESSABLE_ENTITY,
      "Do'kon hozir onlayn buyurtma qabul qilmayapti",
    );
  }

  // 2. Qatorlar soni: 1..30, bir tovar bir marta.
  if (input.items.length === 0) {
    throw validationError("Buyurtmada kamida bitta tovar bo'lishi kerak");
  }
  if (input.items.length > MAX_ORDER_LINES) {
    throw validationError(`Bitta buyurtmada ${MAX_ORDER_LINES} tadan ko'p qator bo'lmaydi`, {
      max: MAX_ORDER_LINES,
      got: input.items.length,
    });
  }
  const seen = new Set<number>();
  for (const item of input.items) {
    if (seen.has(item.productId)) {
      throw validationError('Bir tovar buyurtmada faqat bir marta bo\'lishi mumkin', {
        productId: item.productId,
      });
    }
    seen.add(item.productId);
  }

  // 3. Tovarlar faol va showOnline, miqdor qoidasi.
  const lines: OrderLine[] = [];
  for (const item of input.items) {
    const product = ctx.products.get(item.productId);
    if (!product || !isPublicProduct(product)) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Tovar vitrinada mavjud emas',
        { productId: item.productId },
      );
    }
    if (item.quantity <= 0) {
      throw validationError("Miqdor noldan katta bo'lishi kerak", {
        productId: item.productId,
        quantity: item.quantity,
      });
    }
    assertQuantityValid(product.unit as Unit, item.quantity, `items[${item.productId}].quantity`);
    lines.push({
      productId: product.id,
      name: product.name,
      unit: product.unit,
      price: product.salePrice,
      costPrice: product.costPrice,
      quantity: item.quantity,
    });
  }

  // 4. Bo'sh qoldiq yetadimi (hamma yetmaganlar bitta xatoda).
  const shortages: { productId: number; available: number; requested: number }[] = [];
  for (const line of lines) {
    const product = ctx.products.get(line.productId);
    const available = product ? availableQty(product) : 0;
    if (line.quantity > available) {
      shortages.push({
        productId: line.productId,
        available,
        requested: line.quantity,
      });
    }
  }
  if (shortages.length > 0) {
    throw new AppException(
      ErrorCode.INSUFFICIENT_STOCK,
      HttpStatus.UNPROCESSABLE_ENTITY,
      'Buyurtma uchun qoldiq yetarli emas',
      { items: shortages },
    );
  }

  // 5. Minimal buyurtma summasi.
  const subtotal = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  if (subtotal < store.minOrderAmount) {
    throw new AppException(
      ErrorCode.MIN_ORDER_AMOUNT,
      HttpStatus.UNPROCESSABLE_ENTITY,
      `Minimal buyurtma summasi ${store.minOrderAmount} so'm`,
      { minOrderAmount: store.minOrderAmount, subtotal },
    );
  }

  // 6. Yetkazib berish: yoqilgan bo'lishi va manzil majburiy.
  let deliveryFee = 0;
  if (input.deliveryType === 'DELIVERY') {
    if (!store.deliveryEnabled) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.UNPROCESSABLE_ENTITY,
        "Bu do'konda yetkazib berish o'chirilgan",
      );
    }
    if (!input.address || input.address.trim().length < 5) {
      throw validationError("Yetkazib berish uchun manzil majburiy", {
        fields: [{ field: 'address', message: 'Kamida 5 belgi' }],
      });
    }
    deliveryFee = store.deliveryFee;
  }

  // 7. Jami: yetkazib berish narxi faqat DELIVERY da qo'shiladi.
  return { lines, subtotal, deliveryFee, total: subtotal + deliveryFee };
}
