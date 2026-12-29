import { Unit } from '../catalog/dto/index.js';
import type { UserShortDto } from '../stock/dto/stock.dto.js';
import type { DeliveryType, OrderLine } from './create-order-rules.js';
import type { OrderStatus } from './order-status-rules.js';
import {
  OrderDto,
  PublicOrderCreatedDto,
  PublicOrderDto,
} from './dto/order.dto.js';
import type { StorefrontProductRow } from './public-store-rules.js';

/**
 * T-59: buyurtmaning ichki yozuvi (hozir xotirada; T-05 dan keyin Prisma `Order`).
 * DTO ga aylantirish ALOHIDA faylda — servis qisqa qoladi va javob shakli bir joyda.
 */
export interface OrderRecord {
  id: number;
  number: number;
  publicToken: string;
  status: OrderStatus;
  source: 'WEB' | 'TELEGRAM';
  storeSlug: string;
  storeName: string;
  storePhone: string | null;
  branch: { id: number; name: string };
  customerName: string;
  customerPhone: string;
  customerId: number | null;
  telegramChatId: number | null;
  deliveryType: DeliveryType;
  address: string | null;
  note: string | null;
  items: OrderLine[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  cancelReason: string | null;
  saleId: number | null;
  createdAt: Date;
  confirmedAt: Date | null;
  readyAt: Date | null;
  completedAt: Date | null;
  cancelledAt: Date | null;
  handledBy: UserShortDto | null;
}

const iso = (date: Date | null): string | null => (date ? date.toISOString() : null);

/** Panel uchun `Order`: har qatorda hozirgi bo'sh qoldiq (`available`) bor. */
export function toOrderDto(
  record: OrderRecord,
  productRows: StorefrontProductRow[],
): OrderDto {
  return {
    id: record.id,
    number: record.number,
    status: record.status,
    source: record.source,
    branch: record.branch,
    customerName: record.customerName,
    customerPhone: record.customerPhone,
    customerId: record.customerId,
    deliveryType: record.deliveryType,
    address: record.address,
    note: record.note,
    items: record.items.map((line) => {
      const row = productRows.find((r) => r.id === line.productId);
      const available = row ? row.quantity - row.reserved : 0;
      return {
        productId: line.productId,
        productName: line.name,
        unit: line.unit as Unit,
        quantity: line.quantity,
        unitPrice: line.price,
        amount: line.price * line.quantity,
        available,
      };
    }),
    subtotal: record.subtotal,
    deliveryFee: record.deliveryFee,
    total: record.total,
    cancelReason: record.cancelReason,
    saleId: record.saleId,
    createdAt: record.createdAt.toISOString(),
    confirmedAt: iso(record.confirmedAt),
    readyAt: iso(record.readyAt),
    completedAt: iso(record.completedAt),
    cancelledAt: iso(record.cancelledAt),
    handledBy: record.handledBy,
  };
}

/** Yaratilgan buyurtmaga xaridor javobi — kuzatish tokeni bilan. */
export function toPublicOrderCreated(record: OrderRecord): PublicOrderCreatedDto {
  return {
    number: record.number,
    publicToken: record.publicToken,
    status: record.status,
    total: record.total,
  };
}

/** Xaridor ko'radigan buyurtma: telefon, manzil va ichki maydonlar CHIQMAYDI. */
export function toPublicOrderDto(record: OrderRecord): PublicOrderDto {
  return {
    number: record.number,
    status: record.status,
    storeName: record.storeName,
    storePhone: record.storePhone,
    deliveryType: record.deliveryType,
    items: record.items.map((line) => ({
      name: line.name,
      quantity: line.quantity,
      unit: line.unit as Unit,
      amount: line.price * line.quantity,
    })),
    total: record.total,
    createdAt: record.createdAt.toISOString(),
    cancelReason: record.cancelReason,
  };
}
