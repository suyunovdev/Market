import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { normalizePhone } from '../common/phone.js';
import { tashkentDayRange } from '../common/time.js';
import { paginate, type Paginated } from '../common/dto/pagination.dto.js';
import type { CurrentUserPayload } from '../common/decorators/current-user.decorator.js';
import { buildOrderDraft } from './create-order-rules.js';
import {
  OrderStatus,
  planStatusChange,
  assertOrderTransition,
} from './order-status-rules.js';
import { releaseStock, reserveStock, type StockRow } from './order-stock-rules.js';
import { assertStoreVisible, type StorefrontProductRow } from './public-store-rules.js';
import {
  toOrderDto,
  toPublicOrderCreated,
  toPublicOrderDto,
  type OrderRecord,
} from './order-mapper.js';
import type {
  CompleteOrderDto,
  CompleteOrderResponseDto,
  CreatePublicOrderDto,
  OrderDto,
  OrderPendingCountDto,
  OrderQueryDto,
  PublicOrderCreatedDto,
  PublicOrderDto,
  UpdateOrderStatusDto,
} from './dto/order.dto.js';
import { StorefrontService } from './storefront.service.js';

/**
 * T-59: onlayn buyurtmalar servisi.
 * Hozir buyurtmalar xotirada (demo), qoldiq esa `StorefrontService.productRows` da —
 * shuning uchun band qilish vitrinada darhol ko'rinadi. T-05 dan keyin bu joylarga
 * Prisma (`Order`, `OrderItem`) va `StockService.reserve/release(tx, ...)` keladi.
 */
@Injectable()
export class OrdersService {
  private readonly orders: OrderRecord[] = [];
  private readonly completedByKey = new Map<string, CompleteOrderResponseDto>();
  private nextId = 1;
  private nextNumber = 1001;
  private nextSaleId = 1001;

  constructor(private readonly storefrontService: StorefrontService) {}

  /** `POST /api/public/stores/:slug/orders` — 7.11 dagi tartib bilan. */
  createPublicOrder(slug: string, dto: CreatePublicOrderDto): PublicOrderCreatedDto {
    const store = assertStoreVisible(this.storefrontService.findStoreForOrders(slug));
    const phone = normalizePhone(dto.phone);
    if (!phone) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        "Telefon raqam formati noto'g'ri",
        { fields: [{ field: 'phone', message: 'Masalan: +998901234567' }] },
      );
    }

    const draft = buildOrderDraft(
      {
        customerName: dto.customerName.trim(),
        phone,
        deliveryType: dto.deliveryType,
        address: dto.address,
        note: dto.note,
        items: dto.items,
        telegramInitData: dto.telegramInitData,
      },
      {
        store,
        planAllowsOnlineOrders: this.storefrontService.planAllowsOnlineOrders(),
        products: this.productMap(),
      },
    );

    const record: OrderRecord = {
      id: this.nextId++,
      number: this.nextNumber++,
      publicToken: randomUUID(),
      status: OrderStatus.NEW,
      // T-57: `telegramInitData` tekshirilsa `TELEGRAM` bo'ladi (hozir stub).
      source: dto.telegramInitData ? 'TELEGRAM' : 'WEB',
      storeSlug: store.slug,
      storeName: store.name,
      storePhone: store.phone,
      // T-05: filial nomi bazadan olinadi.
      branch: { id: store.onlineBranchId as number, name: 'Onlayn filial' },
      customerName: dto.customerName.trim(),
      customerPhone: phone,
      // T-59: `CustomersService.findOrCreateByPhone()` (Jahongir) ulanadi.
      customerId: null,
      telegramChatId: null,
      deliveryType: dto.deliveryType,
      address: dto.deliveryType === 'DELIVERY' ? (dto.address ?? '').trim() : null,
      note: dto.note?.trim() || null,
      items: draft.lines,
      subtotal: draft.subtotal,
      deliveryFee: draft.deliveryFee,
      total: draft.total,
      cancelReason: null,
      saleId: null,
      createdAt: new Date(),
      confirmedAt: null,
      readyAt: null,
      completedAt: null,
      cancelledAt: null,
      handledBy: null,
    };
    this.orders.push(record);
    return toPublicOrderCreated(record);
  }

  /** `GET /api/public/orders/:publicToken` — xaridor o'z buyurtmasini ko'radi. */
  getPublicOrder(publicToken: string): PublicOrderDto {
    const record = this.orders.find((o) => o.publicToken === publicToken);
    if (!record) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Buyurtma topilmadi');
    }
    return toPublicOrderDto(record);
  }

  /** `GET /api/orders` — yangisi birinchi, filtrlar `OrderQueryDto` da. */
  listOrders(query: OrderQueryDto): Paginated<OrderDto> {
    const rows = this.storefrontService.productRows;
    const search = query.search?.trim().toLowerCase();
    const fromDate = query.from ? tashkentDayRange(query.from).from : null;
    const toDate = query.to ? tashkentDayRange(query.to).to : null;

    const filtered = this.orders
      .filter((o) => (query.status ? o.status === query.status : true))
      .filter((o) => (query.branchId !== undefined ? o.branch.id === query.branchId : true))
      .filter((o) => (fromDate ? o.createdAt >= fromDate : true))
      .filter((o) => (toDate ? o.createdAt < toDate : true))
      .filter((o) => (search ? this.matchesSearch(o, search) : true))
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime() || b.id - a.id);

    const page = filtered.slice(query.skip, query.skip + query.take);
    return paginate(
      page.map((o) => toOrderDto(o, rows)),
      filtered.length,
      query,
    );
  }

  /** `GET /api/orders/pending-count` — menyu belgisi (T-05: bitta `groupBy`). */
  pendingCount(branchId?: number): OrderPendingCountDto {
    const count = (status: OrderStatus) =>
      this.orders.filter(
        (o) => o.status === status && (branchId === undefined || o.branch.id === branchId),
      ).length;
    return {
      new: count(OrderStatus.NEW),
      confirmed: count(OrderStatus.CONFIRMED),
      ready: count(OrderStatus.READY),
    };
  }

  /** `GET /api/orders/:id`. */
  getOrder(id: number): OrderDto {
    return toOrderDto(this.findOrder(id), this.storefrontService.productRows);
  }

  /** `POST /api/orders/:id/status` — CONFIRMED (band), READY, CANCELLED (bo'shatish). */
  changeStatus(id: number, dto: UpdateOrderStatusDto, user: CurrentUserPayload): OrderDto {
    const order = this.findOrder(id);
    const plan = planStatusChange(order.status, dto.status, dto.reason);

    if (plan.effect === 'reserve') {
      reserveStock(this.stockMap(), toStockItems(order));
    } else if (plan.effect === 'release') {
      releaseStock(this.stockMap(), toStockItems(order));
    }

    order.status = dto.status;
    if (plan.timeField) {
      order[plan.timeField] = new Date();
    }
    order.cancelReason = plan.reason;
    order.handledBy = { id: user.id, fullName: user.fullName };
    return toOrderDto(order, this.storefrontService.productRows);
  }

  /**
   * `POST /api/orders/:id/complete` — bir xil `Idempotency-Key` bilan ikki marta
   * kelsa ikkinchi sotuv yaratilmaydi, o'sha javob qaytadi.
   * T-59: `ShiftService.requireOpenShift` va `SalesService.createFromOrder` (stub) ulanadi.
   */
  completeOrder(
    id: number,
    dto: CompleteOrderDto,
    idempotencyKey: string | undefined,
    user: CurrentUserPayload,
  ): CompleteOrderResponseDto {
    if (!idempotencyKey || idempotencyKey.trim().length === 0) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Idempotency-Key sarlavhasi majburiy',
      );
    }
    const key = `order:${id}:${idempotencyKey.trim()}`;
    const previous = this.completedByKey.get(key);
    if (previous) {
      return previous;
    }

    const order = this.findOrder(id);
    assertOrderTransition(order.status, OrderStatus.COMPLETED);
    const payments = dto.payments;
    const paid = payments.cash + payments.card + payments.transfer;
    if (paid !== order.total) {
      throw new AppException(
        ErrorCode.PAYMENT_MISMATCH,
        HttpStatus.UNPROCESSABLE_ENTITY,
        `To'lov summasi ${order.total} so'mga teng bo'lishi kerak`,
        { expected: order.total, got: paid },
      );
    }

    releaseStock(this.stockMap(), toStockItems(order));
    order.status = OrderStatus.COMPLETED;
    order.completedAt = new Date();
    order.handledBy = { id: user.id, fullName: user.fullName };
    // T-59: hozir stub; `SalesService.createFromOrder(tx, order, payments, user)` qaytargan id.
    order.saleId = this.nextSaleId++;

    const response: CompleteOrderResponseDto = {
      order: toOrderDto(order, this.storefrontService.productRows),
      saleId: order.saleId,
    };
    this.completedByKey.set(key, response);
    return response;
  }

  private findOrder(id: number): OrderRecord {
    const order = this.orders.find((o) => o.id === id);
    if (!order) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Buyurtma topilmadi');
    }
    return order;
  }

  private matchesSearch(order: OrderRecord, search: string): boolean {
    return (
      String(order.number).includes(search) ||
      order.customerName.toLowerCase().includes(search) ||
      order.customerPhone.includes(search)
    );
  }

  private productMap(): ReadonlyMap<number, StorefrontProductRow> {
    return new Map(this.storefrontService.productRows.map((row) => [row.id, row]));
  }

  /** Qoldiq qatorlarining o'zi (nusxa emas) — o'zgartirish vitrinaga darhol yoziladi. */
  private stockMap(): Map<number, StockRow> {
    return new Map(this.storefrontService.productRows.map((row) => [row.id, row]));
  }
}

function toStockItems(order: OrderRecord): { productId: number; quantity: number }[] {
  return order.items.map((line) => ({ productId: line.productId, quantity: line.quantity }));
}
