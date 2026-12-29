import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Role } from '../generated/prisma/client.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { normalizePhone } from '../common/phone.js';
import {
  CreateCustomerDto,
  CustomerDto,
  CustomersListResponseDto,
  ListCustomersQueryDto,
  UpdateCustomerDto,
} from './dto/customers.dto.js';
import {
  calculateCustomerDebt,
  CUSTOMERS_STORE,
  resolveCustomerStoreId,
  type CustomerRecord,
  type CustomerStore,
  type CustomerUserContext,
} from './customers.types.js';

/**
 * T-28: Mijozlar API (docs/api.md 4.8, docs/arxitektura.md 7.8).
 * - Qarz bazada SAQLANMAYDI — har safar formuladan hisoblanadi (bitta bulk so'rovda).
 * - `CASHIER` `debtLimit` bera olmaydi va o'zgartira olmaydi (`403`).
 */
@Injectable()
export class CustomersService {
  constructor(@Inject(CUSTOMERS_STORE) private readonly store: CustomerStore) {}

  async findAll(
    user: CustomerUserContext,
    query: ListCustomersQueryDto,
  ): Promise<CustomersListResponseDto> {
    const storeId = resolveCustomerStoreId(user);
    const [customers, debtMap] = await Promise.all([
      this.store.list(storeId),
      this.store.getDebtMovementsBulk(storeId),
    ]);

    const search = query.search?.trim().toLowerCase();
    const withDebt = customers
      .map((c) => {
        const mov = debtMap.get(c.id) ?? { salesDebt: 0, debtReturns: 0, payments: 0 };
        return { customer: c, debt: calculateCustomerDebt(mov) };
      })
      .filter(({ customer, debt }) => {
        if (query.hasDebt && debt <= 0) return false;
        if (search) {
          return (
            customer.fullName.toLowerCase().includes(search) ||
            customer.phone.toLowerCase().includes(search)
          );
        }
        return true;
      })
      .sort((a, b) => b.customer.id - a.customer.id);

    const totalDebt = withDebt.reduce((sum, x) => sum + x.debt, 0);
    const items = withDebt
      .slice(query.skip, query.skip + query.take)
      .map(({ customer, debt }) => this.toDto(customer, debt));

    return {
      items,
      total: withDebt.length,
      page: query.page,
      pageSize: query.pageSize,
      totals: { debt: totalDebt },
    };
  }

  async findOne(user: CustomerUserContext, id: number): Promise<CustomerDto> {
    const storeId = resolveCustomerStoreId(user);
    const customer = await this.store.findById(storeId, id);
    if (!customer) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Mijoz topilmadi');
    }
    const debt = await this.getDebt(storeId, id);
    return this.toDto(customer, debt);
  }

  async create(user: CustomerUserContext, dto: CreateCustomerDto): Promise<CustomerDto> {
    if (user.role === Role.CASHIER && dto.debtLimit !== undefined) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'Kassir qarz limitini belgilay olmaydi',
      );
    }
    const storeId = resolveCustomerStoreId(user);
    const phone = normalizePhone(dto.phone);
    if (!phone) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Telefon raqami noto\'g\'ri',
      );
    }

    const exists = await this.store.findByPhone(storeId, phone);
    if (exists) {
      throw new AppException(
        ErrorCode.CONFLICT,
        HttpStatus.CONFLICT,
        'Bu telefon raqamli mijoz allaqachon mavjud',
      );
    }

    const created = await this.store.create({
      storeId,
      fullName: dto.fullName.trim(),
      phone,
      note: dto.note?.trim() || null,
      debtLimit: dto.debtLimit ?? null,
      isActive: true,
    });
    return this.toDto(created, 0);
  }

  async update(user: CustomerUserContext, id: number, dto: UpdateCustomerDto): Promise<CustomerDto> {
    if (user.role === Role.CASHIER && dto.debtLimit !== undefined) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'Kassir qarz limitini o\'zgartira olmaydi',
      );
    }
    const storeId = resolveCustomerStoreId(user);
    const existing = await this.store.findById(storeId, id);
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Mijoz topilmadi');
    }

    let phone: string | undefined;
    if (dto.phone !== undefined) {
      const normalized = normalizePhone(dto.phone);
      if (!normalized) {
        throw new AppException(
          ErrorCode.VALIDATION_ERROR,
          HttpStatus.BAD_REQUEST,
          'Telefon raqami noto\'g\'ri',
        );
      }
      const dup = await this.store.findByPhone(storeId, normalized);
      if (dup && dup.id !== id) {
        throw new AppException(
          ErrorCode.CONFLICT,
          HttpStatus.CONFLICT,
          'Bu telefon raqamli mijoz allaqachon mavjud',
        );
      }
      phone = normalized;
    }

    const updated = await this.store.update(storeId, id, {
      ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(dto.note !== undefined ? { note: dto.note === null ? null : dto.note.trim() || null } : {}),
      ...(dto.debtLimit !== undefined ? { debtLimit: dto.debtLimit } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    });
    if (!updated) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Mijoz topilmadi');
    }
    const debt = await this.getDebt(storeId, id);
    return this.toDto(updated, debt);
  }

  /** TZ T-28 interfeysi: mijozning hozirgi qarzi (formuladan hisoblanadi). */
  async getDebt(storeId: number, customerId: number): Promise<number> {
    const mov = await this.store.getDebtMovements(storeId, customerId);
    return calculateCustomerDebt(mov);
  }

  /** TZ T-28 interfeysi: qarzga sotishdan oldin limit tekshiruvi. */
  async assertCanTakeDebt(storeId: number, customerId: number, amount: number): Promise<void> {
    const customer = await this.store.findById(storeId, customerId);
    if (!customer) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Mijoz topilmadi');
    }
    if (!customer.isActive) {
      throw new AppException(
        ErrorCode.INVALID_STATUS_TRANSITION,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Nofaol mijozga qarzga sotib bo\'lmaydi',
      );
    }
    const currentDebt = await this.getDebt(storeId, customerId);
    if (customer.debtLimit !== null && currentDebt + amount > customer.debtLimit) {
      throw new AppException(
        ErrorCode.DEBT_LIMIT_EXCEEDED,
        HttpStatus.UNPROCESSABLE_ENTITY,
        'Mijozning qarz limiti oshib ketdi',
        { currentDebt, requested: amount, debtLimit: customer.debtLimit },
      );
    }
  }

  /** TZ T-28 interfeysi: onlayn buyurtma uchun telefon bo'yicha topish yoki yaratish. */
  async findOrCreateByPhone(
    storeId: number,
    input: { fullName: string; phone: string },
  ): Promise<CustomerDto> {
    const phone = normalizePhone(input.phone);
    if (!phone) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Telefon raqami noto\'g\'ri',
      );
    }
    const existing = await this.store.findByPhone(storeId, phone);
    if (existing) {
      const debt = await this.getDebt(storeId, existing.id);
      return this.toDto(existing, debt);
    }
    const created = await this.store.create({
      storeId,
      fullName: input.fullName.trim(),
      phone,
      note: null,
      debtLimit: null,
      isActive: true,
    });
    return this.toDto(created, 0);
  }

  private toDto(c: CustomerRecord, debt: number): CustomerDto {
    return {
      id: c.id,
      fullName: c.fullName,
      phone: c.phone,
      note: c.note,
      debtLimit: c.debtLimit,
      debt,
      isActive: c.isActive,
      createdAt: c.createdAt.toISOString(),
    };
  }
}
