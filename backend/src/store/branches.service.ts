import { Injectable, NotFoundException, UnprocessableEntityException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { StoreService } from './store.service.js';
import { CreateBranchDto, UpdateBranchDto } from './dto/branch.dto.js';

@Injectable()
export class BranchesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storeService: StoreService,
  ) {}

  /** Faqat kerakli maydonlarni qaytaramiz (Branch tipi). */
  private readonly select = {
    id: true,
    name: true,
    address: true,
    phone: true,
    isActive: true,
  } as const;

  async findAll(includeInactive = false) {
    const storeId = await this.storeService.getCurrentStoreId();
    return this.prisma.branch.findMany({
      where: includeInactive ? { storeId } : { storeId, isActive: true },
      select: this.select,
      orderBy: { id: 'asc' },
    });
  }

  async findOne(id: number) {
    const storeId = await this.storeService.getCurrentStoreId();
    const branch = await this.prisma.branch.findFirst({
      where: { id, storeId },
      select: this.select,
    });
    if (!branch) {
      throw new NotFoundException({
        statusCode: 404,
        code: 'NOT_FOUND',
        message: 'Filial topilmadi',
      });
    }
    return branch;
  }

  async create(dto: CreateBranchDto) {
    const storeId = await this.storeService.getCurrentStoreId();
    return this.prisma.branch.create({
      data: { storeId, name: dto.name, address: dto.address, phone: dto.phone },
      select: this.select,
    });
  }

  async update(id: number, dto: UpdateBranchDto) {
    const branch = await this.findOne(id);
    const store = await this.storeService.getCurrentStore();

    // Filialni o'chirish (isActive: false) qoidalari
    if (dto.isActive === false && branch.isActive) {
      if (store.onlineBranchId === id) {
        throw new UnprocessableEntityException({
          statusCode: 422,
          code: 'ONLINE_BRANCH',
          message: 'Bu onlayn buyurtmalar filiali: avval boshqa filialni tanlang',
        });
      }
      const activeCount = await this.prisma.branch.count({
        where: { storeId: store.id, isActive: true },
      });
      if (activeCount <= 1) {
        throw new UnprocessableEntityException({
          statusCode: 422,
          code: 'LAST_BRANCH',
          message: "Oxirgi faol filialni o'chirib bo'lmaydi",
        });
      }
    }

    return this.prisma.branch.update({
      where: { id },
      data: {
        name: dto.name,
        address: dto.address,
        phone: dto.phone,
        isActive: dto.isActive,
      },
      select: this.select,
    });
  }
}
