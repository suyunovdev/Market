import {
  ConflictException,
  Injectable,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Store } from '../generated/prisma/client.js';
import { UpdateStoreDto } from './dto/store.dto.js';

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/;

@Injectable()
export class StoreService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService,
  ) {}

  /** Hozircha bitta do'kon bor: birinchi yozuvni oladi, bo'lmasa yaratadi. */
  async getCurrentStore(): Promise<Store> {
    const store = await this.prisma.store.findFirst({ orderBy: { id: 'asc' } });
    if (store) return store;
    return this.prisma.store.create({
      data: { name: "Yangi do'kon", slug: 'yangi-dokon' },
    });
  }

  async getCurrentStoreId(): Promise<number> {
    return (await this.getCurrentStore()).id;
  }

  async getSettings() {
    return this.toSettings(await this.getCurrentStore());
  }

  async update(dto: UpdateStoreDto) {
    const store = await this.getCurrentStore();

    // Slug boshqa do'konda band bo'lsa — 409
    if (dto.slug && dto.slug !== store.slug) {
      const taken = await this.prisma.store.findUnique({ where: { slug: dto.slug } });
      if (taken) {
        throw new ConflictException({
          statusCode: 409,
          code: 'SLUG_TAKEN',
          message: 'Bu slug allaqachon band',
        });
      }
    }

    // Onlayn buyurtma yoqilsa — faol filial tanlangan bo'lishi shart
    const onlineOrdersEnabled = dto.onlineOrdersEnabled ?? store.onlineOrdersEnabled;
    const onlineBranchId =
      dto.onlineBranchId !== undefined ? dto.onlineBranchId : store.onlineBranchId;
    if (onlineOrdersEnabled) {
      const branch = onlineBranchId
        ? await this.prisma.branch.findFirst({
            where: { id: onlineBranchId, storeId: store.id, isActive: true },
          })
        : null;
      if (!branch) {
        throw new UnprocessableEntityException({
          statusCode: 422,
          code: 'ONLINE_BRANCH_REQUIRED',
          message: "Onlayn buyurtmalar uchun faol filial tanlanishi kerak",
        });
      }
    }

    const updated = await this.prisma.store.update({
      where: { id: store.id },
      data: {
        name: dto.name,
        slug: dto.slug,
        phone: dto.phone,
        address: dto.address,
        allowNegativeStock: dto.allowNegativeStock,
        cashierMaxDiscountPercent: dto.cashierMaxDiscountPercent,
        receiptWidth: dto.receiptWidth,
        receiptFooter: dto.receiptFooter,
        onlineOrdersEnabled: dto.onlineOrdersEnabled,
        onlineBranchId: dto.onlineBranchId,
        deliveryEnabled: dto.deliveryEnabled,
        deliveryFee: dto.deliveryFee,
        minOrderAmount: dto.minOrderAmount,
      },
    });
    return this.toSettings(updated);
  }

  async isSlugAvailable(slug: string) {
    if (!SLUG_REGEX.test(slug ?? '')) return { available: false };
    const found = await this.prisma.store.findUnique({ where: { slug } });
    return { available: !found };
  }

  /** Baza yozuvini frontend kutadigan StoreSettings shakliga aylantiradi. */
  private toSettings(store: Store) {
    const appUrl = (this.config.get<string>('APP_URL') ?? 'http://localhost:5173').replace(
      /\/$/,
      '',
    );
    const bot = this.config.get<string>('TELEGRAM_BOT_USERNAME');
    return {
      id: store.id,
      name: store.name,
      slug: store.slug,
      phone: store.phone,
      address: store.address,
      allowNegativeStock: store.allowNegativeStock,
      cashierMaxDiscountPercent: store.cashierMaxDiscountPercent,
      receiptWidth: store.receiptWidth,
      receiptFooter: store.receiptFooter,
      onlineOrdersEnabled: store.onlineOrdersEnabled,
      onlineBranchId: store.onlineBranchId,
      deliveryEnabled: store.deliveryEnabled,
      deliveryFee: store.deliveryFee,
      minOrderAmount: store.minOrderAmount,
      vitrinaUrl: `${appUrl}/s/${store.slug}`,
      telegramUrl: bot ? `https://t.me/${bot}?start=s_${store.slug}` : null,
    };
  }
}
