import { HttpStatus, Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { normalizePhone } from '../common/phone.js';
import { paginate } from '../common/dto/pagination.dto.js';
import { StoreService } from '../store/store.service.js';
import {
  CreateCustomerDto,
  ListCustomersDto,
  UpdateCustomerDto,
} from './dto/customer.dto.js';

@Injectable()
export class CustomersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storeService: StoreService,
  ) {}

  async findAll(query: ListCustomersDto) {
    const storeId = await this.storeService.getCurrentStoreId();
    const search = query.search?.trim();
    const where: Prisma.CustomerWhereInput = {
      storeId,
      ...(query.hasDebt ? { debt: { gt: 0 } } : {}),
      ...(search
        ? {
            OR: [
              { fullName: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search } },
            ],
          }
        : {}),
    };

    const [items, total, sum] = await this.prisma.$transaction([
      this.prisma.customer.findMany({
        where,
        orderBy: { id: 'desc' },
        skip: query.skip,
        take: query.take,
      }),
      this.prisma.customer.count({ where }),
      this.prisma.customer.aggregate({ where, _sum: { debt: true } }),
    ]);

    return { ...paginate(items, total, query), totals: { debt: sum._sum.debt ?? 0 } };
  }

  async findOne(id: number) {
    const storeId = await this.storeService.getCurrentStoreId();
    const customer = await this.prisma.customer.findFirst({ where: { id, storeId } });
    if (!customer) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Mijoz topilmadi');
    }
    return customer;
  }

  async create(dto: CreateCustomerDto) {
    const storeId = await this.storeService.getCurrentStoreId();
    const phone = normalizePhone(dto.phone);
    if (!phone) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.UNPROCESSABLE_ENTITY,
        "Telefon raqami noto'g'ri",
      );
    }
    const taken = await this.prisma.customer.findUnique({
      where: { storeId_phone: { storeId, phone } },
    });
    if (taken) {
      throw new AppException(ErrorCode.PHONE_TAKEN, HttpStatus.CONFLICT, 'Bu telefon band');
    }
    return this.prisma.customer.create({
      data: {
        storeId,
        fullName: dto.fullName.trim(),
        phone,
        note: dto.note,
        debtLimit: dto.debtLimit,
      },
    });
  }

  async update(id: number, dto: UpdateCustomerDto) {
    await this.findOne(id);

    let phone: string | undefined;
    if (dto.phone !== undefined) {
      const normalized = normalizePhone(dto.phone);
      if (!normalized) {
        throw new AppException(
          ErrorCode.VALIDATION_ERROR,
          HttpStatus.UNPROCESSABLE_ENTITY,
          "Telefon raqami noto'g'ri",
        );
      }
      phone = normalized;
    }

    try {
      return await this.prisma.customer.update({
        where: { id },
        data: {
          fullName: dto.fullName?.trim(),
          phone,
          note: dto.note,
          debtLimit: dto.debtLimit,
          isActive: dto.isActive,
        },
      });
    } catch (error) {
      // Faqat telefon raqami takrorlanganda (P2002) 409 qaytaramiz,
      // boshqa xatolar (masalan baza uzilishi) o'z holicha yuqoriga chiqadi.
      if (this.isUniqueViolation(error)) {
        throw new AppException(ErrorCode.PHONE_TAKEN, HttpStatus.CONFLICT, 'Bu telefon band');
      }
      throw error;
    }
  }

  private isUniqueViolation(error: unknown): boolean {
    return (
      typeof error === 'object' &&
      error !== null &&
      (error as { code?: string }).code === 'P2002'
    );
  }

  /** Mijozning hozirgi qarzi (T-35 to'lovlari ham shu yerga tayanadi). */
  async getDebt(customerId: number, tx?: Prisma.TransactionClient): Promise<number> {
    const db = tx ?? this.prisma;
    const customer = await db.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Mijoz topilmadi');
    }
    return customer.debt;
  }

  /** Sotuvda: mijozni telefon bo'yicha topadi, bo'lmasa yaratadi. */
  async findOrCreateByPhone(
    tx: Prisma.TransactionClient,
    input: { fullName: string; phone: string },
  ) {
    const phone = normalizePhone(input.phone);
    if (!phone) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.UNPROCESSABLE_ENTITY,
        "Telefon raqami noto'g'ri",
      );
    }
    const storeId = await this.storeService.getCurrentStoreId();
    const existing = await tx.customer.findUnique({
      where: { storeId_phone: { storeId, phone } },
    });
    if (existing) {
      return existing;
    }
    return tx.customer.create({
      data: { storeId, phone, fullName: input.fullName.trim() },
    });
  }

  /** Qarzga sotishdan oldin: qarz + summa limitdan oshmasligi kerak. */
  async assertCanTakeDebt(
    tx: Prisma.TransactionClient,
    customerId: number,
    amount: number,
  ): Promise<void> {
    const customer = await tx.customer.findUnique({ where: { id: customerId } });
    if (!customer) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Mijoz topilmadi');
    }
    if (customer.debtLimit !== null && customer.debt + amount > customer.debtLimit) {
      throw new AppException(
        ErrorCode.DEBT_LIMIT_EXCEEDED,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Qarz limiti oshib ketdi',
      );
    }
  }
}
