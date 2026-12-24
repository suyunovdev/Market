import { randomUUID } from 'node:crypto';
import { HttpStatus, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { tashkentDayRange } from '../common/time.js';
import { StoreService } from '../store/store.service.js';
import {
  CreatePaymentDto,
  CreateSupplierPaymentDto,
  LedgerQueryDto,
  PaymentMethodValue,
} from './dto/payment.dto.js';

/** Qarz daftarining bitta yozuvi (arxitektura.md 7.8). Hozircha faqat to'lovlar bor. */
export interface LedgerEntry {
  id: number;
  date: Date;
  type: 'PAYMENT';
  /** Manfiy — qarz kamaydi */
  amount: number;
  method: PaymentMethodValue;
  note: string | null;
  balanceAfter: number;
  refId: number;
}

/**
 * T-35: mijoz va yetkazib beruvchi qarz to'lovlari.
 * Har bir to'lov bitta tranzaksiyada: qarzni kamaytiradi + to'lov yozuvini yaratadi.
 * Idempotentlik: (storeId, idempotencyKey) unikal — takroriy so'rov yangi yozuv yaratmaydi.
 */
@Injectable()
export class PaymentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storeService: StoreService,
  ) {}

  // ───────────── Mijoz to'lovlari ─────────────

  async createCustomerPayment(
    customerId: number,
    dto: CreatePaymentDto,
    idempotencyKey: string | undefined,
    userId: number,
  ) {
    const key = idempotencyKey?.trim();
    if (!key) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Idempotency-Key sarlavhasi majburiy',
      );
    }

    const storeId = await this.storeService.getCurrentStoreId();
    await this.assertBranch(storeId, dto.branchId);

    const existing = await this.prisma.customerPayment.findUnique({
      where: { storeId_idempotencyKey: { storeId, idempotencyKey: key } },
    });
    if (existing) {
      return existing;
    }

    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, storeId },
    });
    if (!customer) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Mijoz topilmadi');
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        // Qarzni faqat yetarli bo'lsa kamaytiramiz — bir so'rovda tekshirish + yozish
        const updated = await tx.customer.updateMany({
          where: { id: customerId, storeId, debt: { gte: dto.amount } },
          data: { debt: { decrement: dto.amount } },
        });
        if (updated.count === 0) {
          throw new AppException(
            ErrorCode.PAYMENT_EXCEEDS_DEBT,
            HttpStatus.UNPROCESSABLE_ENTITY,
            "To'lov summasi qarzdan katta",
          );
        }
        const after = await tx.customer.findUnique({
          where: { id: customerId },
          select: { debt: true },
        });
        return tx.customerPayment.create({
          data: {
            storeId,
            customerId,
            branchId: dto.branchId,
            cashierId: userId,
            amount: dto.amount,
            method: dto.method,
            note: dto.note,
            debtAfter: after?.debt ?? 0,
            idempotencyKey: key,
          },
        });
      });
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        // Parallel kelgan bir xil so'rov — avval yaratilgan to'lovni qaytaramiz
        const replay = await this.prisma.customerPayment.findUnique({
          where: { storeId_idempotencyKey: { storeId, idempotencyKey: key } },
        });
        if (replay) {
          return replay;
        }
      }
      throw error;
    }
  }

  async listCustomerPayments(customerId: number, query: LedgerQueryDto) {
    const storeId = await this.storeService.getCurrentStoreId();
    const customer = await this.prisma.customer.findFirst({
      where: { id: customerId, storeId },
    });
    if (!customer) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Mijoz topilmadi');
    }
    return this.prisma.customerPayment.findMany({
      where: { customerId, storeId, createdAt: this.dateFilter(query) },
      orderBy: { createdAt: 'desc' },
    });
  }

  async customerLedger(customerId: number, query: LedgerQueryDto): Promise<LedgerEntry[]> {
    const payments = await this.listCustomerPayments(customerId, query);
    return payments
      .slice()
      .reverse()
      .map((p) => ({
        id: p.id,
        date: p.createdAt,
        type: 'PAYMENT' as const,
        amount: -p.amount,
        method: p.method as PaymentMethodValue,
        note: p.note,
        balanceAfter: p.debtAfter,
        refId: p.id,
      }));
  }

  // ───────────── Yetkazib beruvchi to'lovlari ─────────────

  async createSupplierPayment(
    supplierId: number,
    dto: CreateSupplierPaymentDto,
    idempotencyKey: string | undefined,
    userId: number,
  ) {
    // api.md da Idempotency-Key faqat mijoz to'lovida majburiy; bu yerda bo'lmasa o'zimiz yaratamiz
    const key = idempotencyKey?.trim() || randomUUID();
    const storeId = await this.storeService.getCurrentStoreId();
    await this.assertBranch(storeId, dto.branchId);

    const existing = await this.prisma.supplierPayment.findUnique({
      where: { storeId_idempotencyKey: { storeId, idempotencyKey: key } },
    });
    if (existing) {
      return existing;
    }

    const supplier = await this.prisma.supplier.findFirst({
      where: { id: supplierId, storeId },
    });
    if (!supplier) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        HttpStatus.NOT_FOUND,
        'Yetkazib beruvchi topilmadi',
      );
    }

    try {
      return await this.prisma.$transaction(async (tx) => {
        const updated = await tx.supplier.updateMany({
          where: { id: supplierId, storeId, debt: { gte: dto.amount } },
          data: { debt: { decrement: dto.amount } },
        });
        if (updated.count === 0) {
          throw new AppException(
            ErrorCode.PAYMENT_EXCEEDS_DEBT,
            HttpStatus.UNPROCESSABLE_ENTITY,
            "To'lov summasi qarzdan katta",
          );
        }
        const after = await tx.supplier.findUnique({
          where: { id: supplierId },
          select: { debt: true },
        });
        return tx.supplierPayment.create({
          data: {
            storeId,
            supplierId,
            branchId: dto.branchId,
            createdById: userId,
            amount: dto.amount,
            method: dto.method,
            note: dto.note,
            debtAfter: after?.debt ?? 0,
            idempotencyKey: key,
          },
        });
      });
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        const replay = await this.prisma.supplierPayment.findUnique({
          where: { storeId_idempotencyKey: { storeId, idempotencyKey: key } },
        });
        if (replay) {
          return replay;
        }
      }
      throw error;
    }
  }

  /** Yetkazib beruvchi daftari: hozircha faqat to'lovlar (−). Kirim (stock receipt) keyingi taskda. */
  async supplierLedger(supplierId: number, query: LedgerQueryDto): Promise<LedgerEntry[]> {
    const storeId = await this.storeService.getCurrentStoreId();
    const supplier = await this.prisma.supplier.findFirst({
      where: { id: supplierId, storeId },
    });
    if (!supplier) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        HttpStatus.NOT_FOUND,
        'Yetkazib beruvchi topilmadi',
      );
    }
    const payments = await this.prisma.supplierPayment.findMany({
      where: { supplierId, storeId, createdAt: this.dateFilter(query) },
      orderBy: { createdAt: 'asc' },
    });
    return payments.map((p) => ({
      id: p.id,
      date: p.createdAt,
      type: 'PAYMENT' as const,
      amount: -p.amount,
      method: p.method as PaymentMethodValue,
      note: p.note,
      balanceAfter: p.debtAfter,
      refId: p.id,
    }));
  }

  // ───────────── Yordamchi metodlar ─────────────

  private async assertBranch(storeId: number, branchId: number): Promise<void> {
    const branch = await this.prisma.branch.findFirst({ where: { id: branchId, storeId } });
    if (!branch) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Filial topilmadi');
    }
  }

  /** from/to — Toshkent kunlari; to kuni ham to'liq kiradi (keyingi kun 00:00 gacha). */
  private dateFilter(query: LedgerQueryDto) {
    const filter: { gte?: Date; lt?: Date } = {};
    if (query.from) {
      filter.gte = tashkentDayRange(query.from).from;
    }
    if (query.to) {
      filter.lt = tashkentDayRange(query.to).to;
    }
    if (filter.gte && filter.lt && filter.gte >= filter.lt) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.UNPROCESSABLE_ENTITY,
        "from sanasi to sanasidan keyin bo'lmasin",
      );
    }
    return filter.gte || filter.lt ? filter : undefined;
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      (error as { code?: string }).code === 'P2002'
    );
  }
}
