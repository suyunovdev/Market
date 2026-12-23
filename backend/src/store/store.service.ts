import { HttpStatus, Inject, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from '../generated/prisma/client.js';
import { AuditService } from '../audit/audit.service.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { normalizePhone } from '../common/phone.js';
import {
  BranchDto,
  CreateBranchDto,
  SLUG_REGEX,
  SlugAvailableResponseDto,
  StoreSettingsDto,
  UpdateBranchDto,
  UpdateStoreSettingsDto,
} from './dto/index.js';
import {
  resolveStoreId,
  STORE_SETTINGS_REPOSITORY,
  type BranchRecord,
  type StoreRecord,
  type StoreSettingsRepository,
  type StoreUserContext,
} from './store.types.js';

/**
 * T-17: Filiallar va do'kon sozlamalari API (docs/api.md 4.4, docs/arxitektura.md 6.2).
 * - `GET` so'rovi hech qachon bazaga yozmaydi.
 * - `CASHIER` va `STOREKEEPER` faqat o'z filialini ko'radi.
 * - Oxirgi faol filialni nofaol qilish → `422 LAST_BRANCH`.
 * - `onlineBranchId` bo'lgan filialni nofaol qilishdan oldin boshqasini tanlash kerak (`422`).
 * - Slug band bo'lsa → `409 CONFLICT`.
 */
@Injectable()
export class StoreService {
  constructor(
    @Inject(STORE_SETTINGS_REPOSITORY) private readonly repo: StoreSettingsRepository,
    private readonly configService: ConfigService,
    private readonly auditService: AuditService,
  ) {}

  async listBranches(user: StoreUserContext, includeInactive = false): Promise<BranchDto[]> {
    const storeId = resolveStoreId(user);
    const branches = await this.repo.listBranches(storeId, includeInactive);

    const visible =
      (user.role === Role.CASHIER || user.role === Role.STOREKEEPER) &&
      typeof user.branchId === 'number'
        ? branches.filter((b) => b.id === user.branchId)
        : branches;

    return visible.map((b) => this.toBranchDto(b));
  }

  async createBranch(actor: StoreUserContext, dto: CreateBranchDto): Promise<BranchDto> {
    const storeId = resolveStoreId(actor);
    const name = dto.name.trim();

    const duplicate = await this.repo.findBranchByName(storeId, name);
    if (duplicate) {
      throw new AppException(
        ErrorCode.CONFLICT,
        HttpStatus.CONFLICT,
        `"${name}" nomli filial allaqachon mavjud`,
      );
    }

    const phone = this.normalizeOptionalPhone(dto.phone);
    const created = await this.repo.createBranch(storeId, {
      name,
      address: dto.address?.trim() || null,
      phone,
    });

    await this.auditService.log({
      actorId: actor.id,
      action: 'CREATE',
      entity: 'Branch',
      entityId: created.id,
      summary: `Filial yaratildi: ${created.name}`,
      after: { id: created.id, name: created.name, isActive: created.isActive },
    });

    return this.toBranchDto(created);
  }

  async updateBranch(
    actor: StoreUserContext,
    branchId: number,
    dto: UpdateBranchDto,
  ): Promise<BranchDto> {
    const storeId = resolveStoreId(actor);
    const existing = await this.repo.findBranchById(storeId, branchId);
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Filial topilmadi');
    }

    const name = dto.name !== undefined ? dto.name.trim() : undefined;
    if (name !== undefined && name.toLowerCase() !== existing.name.toLowerCase()) {
      const duplicate = await this.repo.findBranchByName(storeId, name);
      if (duplicate && duplicate.id !== branchId) {
        throw new AppException(
          ErrorCode.CONFLICT,
          HttpStatus.CONFLICT,
          `"${name}" nomli filial allaqachon mavjud`,
        );
      }
    }

    if (dto.isActive === false && existing.isActive) {
      const activeCount = await this.repo.countActiveBranches(storeId);
      if (activeCount <= 1) {
        throw new AppException(
          ErrorCode.LAST_BRANCH,
          HttpStatus.UNPROCESSABLE_ENTITY,
          'Oxirgi faol filialni o\'chirib bo\'lmaydi',
        );
      }
      const store = await this.repo.findStoreById(storeId);
      if (store && store.onlineBranchId === branchId) {
        throw new AppException(
          ErrorCode.INVALID_STATUS_TRANSITION,
          HttpStatus.UNPROCESSABLE_ENTITY,
          'Onlayn buyurtma filiali nofaol qilinishidan oldin boshqa filialni tanlang',
        );
      }
    }

    const phone =
      dto.phone === undefined ? undefined : dto.phone === null ? null : this.normalizeOptionalPhone(dto.phone);

    const updated = await this.repo.updateBranch(storeId, branchId, {
      ...(name !== undefined ? { name } : {}),
      ...(dto.address !== undefined ? { address: dto.address === null ? null : dto.address.trim() || null } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
    });
    if (!updated) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Filial topilmadi');
    }

    await this.auditService.log({
      actorId: actor.id,
      action: 'UPDATE',
      entity: 'Branch',
      entityId: updated.id,
      summary: `Filial yangilandi: ${updated.name}`,
      before: { name: existing.name, isActive: existing.isActive },
      after: { name: updated.name, isActive: updated.isActive },
    });

    return this.toBranchDto(updated);
  }

  async getStore(user: StoreUserContext): Promise<StoreSettingsDto> {
    const storeId = resolveStoreId(user);
    const store = await this.repo.findStoreById(storeId);
    if (!store) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Do\'kon topilmadi');
    }
    return this.toStoreSettingsDto(store);
  }

  async checkSlugAvailable(user: StoreUserContext, slug: string): Promise<SlugAvailableResponseDto> {
    const normalized = slug.trim().toLowerCase();
    if (!SLUG_REGEX.test(normalized)) {
      return { available: false };
    }
    const storeId = resolveStoreId(user);
    const existing = await this.repo.findStoreBySlugGlobal(normalized);
    return { available: !existing || existing.id === storeId };
  }

  async updateStore(
    actor: StoreUserContext,
    dto: UpdateStoreSettingsDto,
  ): Promise<StoreSettingsDto> {
    const storeId = resolveStoreId(actor);
    const existing = await this.repo.findStoreById(storeId);
    if (!existing) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Do\'kon topilmadi');
    }

    if (dto.slug !== undefined && dto.slug !== existing.slug) {
      const taken = await this.repo.findStoreBySlugGlobal(dto.slug);
      if (taken && taken.id !== storeId) {
        throw new AppException(
          ErrorCode.CONFLICT,
          HttpStatus.CONFLICT,
          'Bu vitrina manzili (slug) allaqachon band',
        );
      }
    }

    const nextOnlineEnabled = dto.onlineOrdersEnabled ?? existing.onlineOrdersEnabled;
    const nextOnlineBranchId =
      dto.onlineBranchId !== undefined ? dto.onlineBranchId : existing.onlineBranchId;

    if (nextOnlineEnabled) {
      if (nextOnlineBranchId === null) {
        throw new AppException(
          ErrorCode.VALIDATION_ERROR,
          HttpStatus.UNPROCESSABLE_ENTITY,
          'Onlayn buyurtmalarni yoqish uchun onlineBranchId majburiy',
        );
      }
      const branch = await this.repo.findBranchById(storeId, nextOnlineBranchId);
      if (!branch || !branch.isActive) {
        throw new AppException(
          ErrorCode.NOT_FOUND,
          HttpStatus.NOT_FOUND,
          'Tanlangan faol onlayn filial topilmadi',
        );
      }
    } else if (dto.onlineBranchId !== undefined && dto.onlineBranchId !== null) {
      const branch = await this.repo.findBranchById(storeId, dto.onlineBranchId);
      if (!branch) {
        throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Filial topilmadi');
      }
    }

    const phone =
      dto.phone === undefined ? undefined : dto.phone === null ? null : this.normalizeOptionalPhone(dto.phone);

    const updated = await this.repo.updateStore(storeId, {
      ...(dto.name !== undefined ? { name: dto.name.trim() } : {}),
      ...(dto.slug !== undefined ? { slug: dto.slug } : {}),
      ...(phone !== undefined ? { phone } : {}),
      ...(dto.address !== undefined ? { address: dto.address === null ? null : dto.address.trim() || null } : {}),
      ...(dto.allowNegativeStock !== undefined ? { allowNegativeStock: dto.allowNegativeStock } : {}),
      ...(dto.cashierMaxDiscountPercent !== undefined
        ? { cashierMaxDiscountPercent: dto.cashierMaxDiscountPercent }
        : {}),
      ...(dto.receiptWidth !== undefined ? { receiptWidth: dto.receiptWidth } : {}),
      ...(dto.receiptFooter !== undefined
        ? { receiptFooter: dto.receiptFooter === null ? null : dto.receiptFooter.trim() || null }
        : {}),
      ...(dto.onlineOrdersEnabled !== undefined ? { onlineOrdersEnabled: dto.onlineOrdersEnabled } : {}),
      ...(dto.onlineBranchId !== undefined ? { onlineBranchId: dto.onlineBranchId } : {}),
      ...(dto.deliveryEnabled !== undefined ? { deliveryEnabled: dto.deliveryEnabled } : {}),
      ...(dto.deliveryFee !== undefined ? { deliveryFee: dto.deliveryFee } : {}),
      ...(dto.minOrderAmount !== undefined ? { minOrderAmount: dto.minOrderAmount } : {}),
    });
    if (!updated) {
      throw new AppException(ErrorCode.NOT_FOUND, HttpStatus.NOT_FOUND, 'Do\'kon topilmadi');
    }

    await this.auditService.log({
      actorId: actor.id,
      action: 'UPDATE',
      entity: 'Store',
      entityId: updated.id,
      summary: 'Do\'kon sozlamalari yangilandi',
      before: { ...existing },
      after: { ...updated },
    });

    return this.toStoreSettingsDto(updated);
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

  private toBranchDto(b: BranchRecord): BranchDto {
    return { id: b.id, name: b.name, address: b.address, phone: b.phone, isActive: b.isActive };
  }

  private toStoreSettingsDto(s: StoreRecord): StoreSettingsDto {
    const appUrl = (this.configService.get<string>('APP_URL') ?? 'http://localhost:5173').replace(/\/+$/, '');
    const botUsername = this.configService.get<string>('TELEGRAM_BOT_USERNAME')?.trim();
    return {
      ...s,
      vitrinaUrl: `${appUrl}/s/${s.slug}`,
      telegramUrl: botUsername ? `https://t.me/${botUsername}?start=s_${s.slug}` : null,
    };
  }
}
