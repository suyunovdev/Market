import { HttpStatus, Injectable } from '@nestjs/common';
import { AppException, ErrorCode } from '../common/errors.js';
import { normalizePhone } from '../common/phone.js';
import {
  CreateSupplierDto,
  ListSuppliersQueryDto,
  SupplierDto,
  SuppliersListResponseDto,
  UpdateSupplierDto,
  type SupplierRecord,
  type SupplierUserContext,
} from './dto/suppliers.dto.js';

function resolveStoreId(user: SupplierUserContext): number {
  return typeof user.storeId === 'number' && Number.isInteger(user.storeId) && user.storeId > 0
    ? user.storeId
    : 1;
}

/**
 * T-28: Yetkazib beruvchilar API (docs/api.md 4.9, docs/arxitektura.md 7.9).
 * Qarz bazada saqlanmaydi: `Σ StockReceipt.total (POSTED) − Σ SupplierPayment.amount`.
 */
@Injectable()
export class SuppliersService {
  private nextId = 1;
  private readonly records: SupplierRecord[] = [];
  private readonly debts = new Map<string, { receipts: number; payments: number }>();

  setDebtMovements(storeId: number, supplierId: number, receipts: number, payments: number): void {
    this.debts.set(`${storeId}:${supplierId}`, { receipts, payments });
  }

  private getDebt(storeId: number, supplierId: number): number {
    const mov = this.debts.get(`${storeId}:${supplierId}`);
    return mov ? mov.receipts - mov.payments : 0;
  }

  async findAll(
    user: SupplierUserContext,
    query: ListSuppliersQueryDto,
  ): Promise<SuppliersListResponseDto> {
    const storeId = resolveStoreId(user);
    const search = query.search?.trim().toLowerCase();

    const matched = this.records
      .filter((s) => s.storeId === storeId && (query.includeInactive || s.isActive))
      .map((s) => ({ s, debt: this.getDebt(storeId, s.id) }))
      .filter(({ s, debt }) => {
        if (query.hasDebt && debt <= 0) return false;
        if (search) {
          return (
            s.name.toLowerCase().includes(search) || (s.phone?.toLowerCase().includes(search) ?? false)
          );
        }
        return true;
      })
      .sort((a, b) => b.s.id - a.s.id);

    const totalDebt = matched.reduce((sum, x) => sum + x.debt, 0);
    const items = matched
      .slice(query.skip, query.skip + query.take)
      .map(({ s, debt }) => this.toDto(s, debt));

    return {
      items,
      total: matched.length,
      page: query.page,
      pageSize: query.pageSize,
      totals: { debt: totalDebt },
    };
  }

  async findOne(user: SupplierUserContext, id: number): Promise<SupplierDto> {
    const storeId = resolveStoreId(user);
    const found = this.records.find((s) => s.storeId === storeId && s.id === id);
    if (!found) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Yetkazib beruvchi topilmadi');
    }
    return this.toDto(found, this.getDebt(storeId, found.id));
  }

  async create(user: SupplierUserContext, dto: CreateSupplierDto): Promise<SupplierDto> {
    const storeId = resolveStoreId(user);
    const name = dto.name.trim();
    const dup = this.records.find(
      (s) => s.storeId === storeId && s.name.toLowerCase() === name.toLowerCase(),
    );
    if (dup) {
      throw new AppException(
        ErrorCode.CONFLICT,
        HttpStatus.CONFLICT,
        `"${name}" nomli yetkazib beruvchi allaqachon mavjud`,
      );
    }

    const phone = this.normalizeOptionalPhone(dto.phone);
    const record: SupplierRecord = {
      id: this.nextId++,
      storeId,
      name,
      phone,
      note: dto.note?.trim() || null,
      isActive: true,
    };
    this.records.push(record);
    return this.toDto(record, 0);
  }

  async update(user: SupplierUserContext, id: number, dto: UpdateSupplierDto): Promise<SupplierDto> {
    const storeId = resolveStoreId(user);
    const target = this.records.find((s) => s.storeId === storeId && s.id === id);
    if (!target) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Yetkazib beruvchi topilmadi');
    }

    if (dto.name !== undefined) {
      const name = dto.name.trim();
      const dup = this.records.find(
        (s) => s.storeId === storeId && s.id !== id && s.name.toLowerCase() === name.toLowerCase(),
      );
      if (dup) {
        throw new AppException(
          ErrorCode.CONFLICT,
          HttpStatus.CONFLICT,
          `"${name}" nomli yetkazib beruvchi allaqachon mavjud`,
        );
      }
      target.name = name;
    }

    if (dto.phone !== undefined) {
      target.phone = dto.phone === null ? null : this.normalizeOptionalPhone(dto.phone);
    }
    if (dto.note !== undefined) {
      target.note = dto.note === null ? null : dto.note.trim() || null;
    }
    if (dto.isActive !== undefined) {
      target.isActive = dto.isActive;
    }

    return this.toDto(target, this.getDebt(storeId, target.id));
  }

  private normalizeOptionalPhone(input?: string): string | null {
    if (!input) return null;
    const normalized = normalizePhone(input);
    if (!normalized) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Telefon raqami noto\'g\'ri',
      );
    }
    return normalized;
  }

  private toDto(s: SupplierRecord, debt: number): SupplierDto {
    return {
      id: s.id,
      name: s.name,
      phone: s.phone,
      note: s.note,
      isActive: s.isActive,
      debt,
    };
  }
}
