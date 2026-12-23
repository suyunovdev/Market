import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { Role } from '../generated/prisma/client.js';
import { AuditService } from '../audit/audit.service.js';
import { paginate } from '../common/dto/pagination.dto.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { hashPassword } from '../common/password.js';
import { normalizePhone } from '../common/phone.js';
import {
  CreateUserDto,
  ListUsersQueryDto,
  ResetPasswordDto,
  UpdateUserDto,
  UserDto,
  UsersPaginatedResponseDto,
} from './dto/index.js';
import {
  resolveUsersStoreId,
  SESSION_REVOKER,
  USERS_STORE,
  type SessionRevoker,
  type StaffRecord,
  type StaffUserContext,
  type UsersStore,
} from './users.types.js';

const BRANCH_REQUIRED_ROLES: Role[] = [Role.CASHIER, Role.STOREKEEPER];
const MANAGER_ALLOWED_ROLES: Role[] = [Role.CASHIER, Role.STOREKEEPER];

/**
 * T-16: Xodimlar API (docs/api.md 4.3, docs/tz/jahongir-backend-4.md).
 * - Javobda hech qachon `passwordHash` qaytmaydi.
 * - Telefon normallashtiriladi va platforma bo'yicha unique (`409 PHONE_TAKEN`).
 * - `OWNER` va `SUPER_ADMIN` yaratib bo'lmaydi (`403`).
 * - `MANAGER` faqat `CASHIER` va `STOREKEEPER` yaratadi va boshqaradi.
 * - Bloklash va parolni tiklashda barcha sessiyalar yopiladi (`revokeAllSessions`).
 */
@Injectable()
export class UsersService {
  constructor(
    @Inject(USERS_STORE) private readonly store: UsersStore,
    @Inject(SESSION_REVOKER) private readonly sessionRevoker: SessionRevoker,
    private readonly auditService: AuditService,
  ) {}

  async findAll(user: StaffUserContext, query: ListUsersQueryDto): Promise<UsersPaginatedResponseDto> {
    const storeId = resolveUsersStoreId(user);
    const { items, total } = await this.store.list({
      storeId,
      search: query.search,
      role: query.role,
      branchId: query.branchId,
      isActive: query.isActive,
      skip: query.skip,
      take: query.take,
    });

    const mapped = await Promise.all(items.map((record) => this.toUserDto(storeId, record)));
    return paginate(mapped, total, query);
  }

  async findOne(user: StaffUserContext, id: number): Promise<UserDto> {
    const storeId = resolveUsersStoreId(user);
    const found = await this.store.findById(storeId, id);
    if (!found) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xodim topilmadi');
    }
    return this.toUserDto(storeId, found);
  }

  async create(actor: StaffUserContext, dto: CreateUserDto): Promise<UserDto> {
    const storeId = resolveUsersStoreId(actor);
    this.assertCanAssignRole(actor, dto.role);

    const phone = normalizePhone(dto.phone);
    if (!phone) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Telefon raqami noto\'g\'ri',
      );
    }

    if (dto.password === phone) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Parol telefon raqami bilan bir xil bo\'lmasligi kerak',
      );
    }

    const existing = await this.store.findByPhoneGlobal(phone);
    if (existing) {
      throw new AppException(
        ErrorCode.PHONE_TAKEN,
        HttpStatus.CONFLICT,
        'Bu telefon raqami allaqachon band',
      );
    }

    const branchId = await this.validateBranchForRole(storeId, dto.role, dto.branchId ?? null);
    const passwordHash = await hashPassword(dto.password);

    const created = await this.store.create({
      storeId,
      fullName: dto.fullName.trim(),
      phone,
      passwordHash,
      role: dto.role,
      branchId,
      isActive: true,
      mustChangePassword: true,
    });

    await this.auditService.log({
      actorId: actor.id,
      action: 'CREATE',
      entity: 'User',
      entityId: created.id,
      summary: `Xodim yaratildi: ${created.fullName} (${created.role})`,
      after: {
        id: created.id,
        fullName: created.fullName,
        phone: created.phone,
        role: created.role,
        branchId: created.branchId,
      },
    });

    return this.toUserDto(storeId, created);
  }

  async update(actor: StaffUserContext, id: number, dto: UpdateUserDto): Promise<UserDto> {
    const storeId = resolveUsersStoreId(actor);
    const target = await this.store.findById(storeId, id);
    if (!target) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xodim topilmadi');
    }

    this.assertCanManageTarget(actor, target);
    const nextRole = dto.role ?? target.role;
    if (dto.role !== undefined) {
      this.assertCanAssignRole(actor, dto.role);
    }

    const requestedBranchId = dto.branchId !== undefined ? dto.branchId : target.branchId;
    const nextBranchId = await this.validateBranchForRole(storeId, nextRole, requestedBranchId);

    const updated = await this.store.update(storeId, id, {
      ...(dto.fullName !== undefined ? { fullName: dto.fullName.trim() } : {}),
      role: nextRole,
      branchId: nextBranchId,
    });
    if (!updated) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xodim topilmadi');
    }

    await this.auditService.log({
      actorId: actor.id,
      action: 'UPDATE',
      entity: 'User',
      entityId: updated.id,
      summary: `Xodim yangilandi: ${updated.fullName}`,
      before: { fullName: target.fullName, role: target.role, branchId: target.branchId },
      after: { fullName: updated.fullName, role: updated.role, branchId: updated.branchId },
    });

    return this.toUserDto(storeId, updated);
  }

  async block(actor: StaffUserContext, id: number): Promise<UserDto> {
    const storeId = resolveUsersStoreId(actor);
    const target = await this.store.findById(storeId, id);
    if (!target) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xodim topilmadi');
    }
    if (target.id === actor.id) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'O\'zingizni bloklay olmaysiz',
      );
    }
    this.assertCanManageTarget(actor, target);

    const updated = await this.store.update(storeId, id, { isActive: false });
    if (!updated) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xodim topilmadi');
    }
    await this.sessionRevoker.revokeAllSessions(updated.id);

    await this.auditService.log({
      actorId: actor.id,
      action: 'STATUS_CHANGE',
      entity: 'User',
      entityId: updated.id,
      summary: `Xodim bloklandi: ${updated.fullName}`,
      before: { isActive: target.isActive },
      after: { isActive: false },
    });

    return this.toUserDto(storeId, updated);
  }

  async unblock(actor: StaffUserContext, id: number): Promise<UserDto> {
    const storeId = resolveUsersStoreId(actor);
    const target = await this.store.findById(storeId, id);
    if (!target) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xodim topilmadi');
    }
    this.assertCanManageTarget(actor, target);

    const updated = await this.store.update(storeId, id, { isActive: true });
    if (!updated) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xodim topilmadi');
    }

    await this.auditService.log({
      actorId: actor.id,
      action: 'STATUS_CHANGE',
      entity: 'User',
      entityId: updated.id,
      summary: `Xodim blokdan chiqarildi: ${updated.fullName}`,
      before: { isActive: target.isActive },
      after: { isActive: true },
    });

    return this.toUserDto(storeId, updated);
  }

  async resetPassword(actor: StaffUserContext, id: number, dto: ResetPasswordDto): Promise<void> {
    const storeId = resolveUsersStoreId(actor);
    const target = await this.store.findById(storeId, id);
    if (!target) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Xodim topilmadi');
    }
    this.assertCanManageTarget(actor, target);

    if (dto.newPassword === target.phone) {
      throw new AppException(
        ErrorCode.VALIDATION_ERROR,
        HttpStatus.BAD_REQUEST,
        'Parol telefon raqami bilan bir xil bo\'lmasligi kerak',
      );
    }

    const passwordHash = await hashPassword(dto.newPassword);
    await this.store.update(storeId, id, { passwordHash, mustChangePassword: true });
    await this.sessionRevoker.revokeAllSessions(target.id);

    await this.auditService.log({
      actorId: actor.id,
      action: 'PASSWORD_RESET',
      entity: 'User',
      entityId: target.id,
      summary: `Xodim paroli tiklandi: ${target.fullName}`,
    });
  }

  private assertCanAssignRole(actor: StaffUserContext, role: Role): void {
    if (role === Role.OWNER || role === Role.SUPER_ADMIN) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'OWNER yoki SUPER_ADMIN rolini yaratib yoki berib bo\'lmaydi',
      );
    }
    if (actor.role === Role.MANAGER && !MANAGER_ALLOWED_ROLES.includes(role)) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'Menejer faqat CASHIER va STOREKEEPER yarata oladi',
      );
    }
  }

  private assertCanManageTarget(actor: StaffUserContext, target: StaffRecord): void {
    if (target.role === Role.OWNER || target.role === Role.SUPER_ADMIN) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'OWNER yoki SUPER_ADMIN ni o\'zgartirish yoki bloklash mumkin emas',
      );
    }
    if (actor.role === Role.MANAGER && !MANAGER_ALLOWED_ROLES.includes(target.role)) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'Menejer boshqa menejerni o\'zgartira olmaydi',
      );
    }
  }

  private async validateBranchForRole(
    storeId: number,
    role: Role,
    branchId: number | null,
  ): Promise<number | null> {
    if (BRANCH_REQUIRED_ROLES.includes(role)) {
      if (branchId === null) {
        throw new AppException(
          ErrorCode.VALIDATION_ERROR,
          HttpStatus.BAD_REQUEST,
          'CASHIER va STOREKEEPER uchun branchId majburiy',
        );
      }
      const branch = await this.store.findBranchById(storeId, branchId);
      if (!branch) {
        throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Filial topilmadi');
      }
      return branch.id;
    }
    if (branchId !== null) {
      const branch = await this.store.findBranchById(storeId, branchId);
      if (!branch) {
        throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Filial topilmadi');
      }
      return branch.id;
    }
    return null;
  }

  private async toUserDto(storeId: number, record: StaffRecord): Promise<UserDto> {
    const branch =
      record.branchId !== null ? await this.store.findBranchById(storeId, record.branchId) : null;
    return {
      id: record.id,
      fullName: record.fullName,
      phone: record.phone,
      role: record.role,
      branch: branch ? { id: branch.id, name: branch.name } : null,
      isActive: record.isActive,
      mustChangePassword: record.mustChangePassword,
      lastLoginAt: record.lastLoginAt ? record.lastLoginAt.toISOString() : null,
      createdAt: record.createdAt.toISOString(),
    };
  }
}
