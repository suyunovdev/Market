import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { CurrentUser, Roles } from '../common/decorators/index.js';
import { ApiPaginatedResponse, type Paginated } from '../common/dto/pagination.dto.js';
import { AdminService } from './admin.service.js';
import {
  AdminStatsDto,
  AdminStoreDetailDto,
  AdminStoreDto,
  AdminStoresQueryDto,
  BlockStoreDto,
  ChangeStorePlanDto,
} from './dto/admin.dto.js';

@ApiTags('Admin')
@ApiBearerAuth()
@Roles(Role.SUPER_ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('stats')
  @ApiOperation({ summary: 'Platforma umumiy statistikasi (kontrakt)' })
  @ApiResponse({ status: 200, description: 'Umumiy statistika', type: AdminStatsDto })
  @ApiResponse({ status: 401, description: "Avtorizatsiyadan o'tilmagan" })
  @ApiResponse({ status: 403, description: 'Faqat SUPER_ADMIN uchun' })
  async getStats(): Promise<AdminStatsDto> {
    return this.adminService.getStats();
  }

  @Get('stores')
  @ApiOperation({ summary: "Do'konlar ro'yxati (kontrakt)" })
  @ApiPaginatedResponse(AdminStoreDto)
  @ApiResponse({ status: 403, description: 'Faqat SUPER_ADMIN uchun' })
  async listStores(@Query() query: AdminStoresQueryDto): Promise<Paginated<AdminStoreDto>> {
    return this.adminService.listStores(query);
  }

  @Get('stores/:id')
  @ApiOperation({ summary: "Bitta do'kon va uning tarif to'lovlari tarixi (kontrakt)" })
  @ApiResponse({ status: 200, description: "Do'kon ma'lumotlari", type: AdminStoreDetailDto })
  @ApiResponse({ status: 404, description: "Do'kon topilmadi" })
  async getStore(@Param('id', ParseIntPipe) id: number): Promise<AdminStoreDetailDto> {
    return this.adminService.getStore(id);
  }

  @Post('stores/:id/plan')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Do'kon tarifini o'zgartirish yoki uzaytirish (kontrakt)" })
  @ApiResponse({ status: 200, description: "Yangilangan do'kon", type: AdminStoreDto })
  @ApiResponse({ status: 404, description: "Do'kon topilmadi" })
  async changeStorePlan(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: ChangeStorePlanDto,
    @CurrentUser('id') actorId: number,
  ): Promise<AdminStoreDto> {
    return this.adminService.changeStorePlan(id, dto, actorId);
  }

  @Post('stores/:id/block')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Do'konni bloklash va barcha sessiyalarini yopish (kontrakt)" })
  @ApiResponse({ status: 200, description: "Bloklangan do'kon", type: AdminStoreDto })
  @ApiResponse({ status: 404, description: "Do'kon topilmadi" })
  async blockStore(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: BlockStoreDto,
    @CurrentUser('id') actorId: number,
  ): Promise<AdminStoreDto> {
    return this.adminService.blockStore(id, dto, actorId);
  }

  @Post('stores/:id/unblock')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: "Do'konni blokdan chiqarish (kontrakt)" })
  @ApiResponse({ status: 200, description: "Faollashtirilgan do'kon", type: AdminStoreDto })
  @ApiResponse({ status: 404, description: "Do'kon topilmadi" })
  async unblockStore(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser('id') actorId: number,
  ): Promise<AdminStoreDto> {
    return this.adminService.unblockStore(id, actorId);
  }
}
