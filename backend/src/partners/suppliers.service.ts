import { HttpStatus, Injectable } from '@nestjs/common';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { normalizePhone } from '../common/phone.js';
import { paginate } from '../common/dto/pagination.dto.js';
import { StoreService } from '../store/store.service.js';
import {
  CreateSupplierDto,
  ListSuppliersDto,
  UpdateSupplierDto,
} from './dto/supplier.dto.js';

@Injectable()
export class SuppliersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storeService: StoreService,
  ) {}

  async findAll(query: ListSuppliersDto) {
    const storeId = await this.storeService.getCurrentStoreId();
    const search = query.search?.trim();
    const where: Prisma.SupplierWhereInput = {
      storeId,
      ...(search
        ? {
            OR: [
              { name: { contains: search, mode: 'insensitive' } },
              { phone: { contains: search } },
            ],
          }
        : {}),
    };

    const [items, total, sum] = await this.prisma.$transaction([
      this.prisma.supplier.findMany({
        where,
        orderBy: { id: 'desc' },
        skip: query.skip,
        take: query.take,
      }),
      this.prisma.supplier.count({ where }),
      this.prisma.supplier.aggregate({ where, _sum: { debt: true } }),
    ]);

    return { ...paginate(items, total, query), totals: { debt: sum._sum.debt ?? 0 } };
  }

  async findOne(id: number) {
    const storeId = await this.storeService.getCurrentStoreId();
    const supplier = await this.prisma.supplier.findFirst({ where: { id, storeId } });
    if (!supplier) {
      throw new AppException(
        ErrorCode.NOT_FOUND,
        HttpStatus.NOT_FOUND,
        'Yetkazib beruvchi topilmadi',
      );
    }
    return supplier;
  }

  async create(dto: CreateSupplierDto) {
    const storeId = await this.storeService.getCurrentStoreId();
    const phone = await this.cleanPhone(dto.phone);
    return this.prisma.supplier.create({
      data: { storeId, name: dto.name.trim(), phone, note: dto.note },
    });
  }

  async update(id: number, dto: UpdateSupplierDto) {
    await this.findOne(id);
    const phone = dto.phone !== undefined ? await this.cleanPhone(dto.phone) : undefined;
    return this.prisma.supplier.update({
      where: { id },
      data: { name: dto.name, phone, note: dto.note, isActive: dto.isActive },
    });
  }

  private async cleanPhone(phone?: string): Promise<string | null | undefined> {
    if (phone === undefined) {
      return undefined;
    }
    const normalized = normalizePhone(phone);
    if (!normalized) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.UNPROCESSABLE_ENTITY,
        "Telefon raqami noto'g'ri",
      );
    }
    return normalized;
  }
}
