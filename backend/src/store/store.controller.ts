import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { CurrentUser, Roles } from '../common/decorators/index.js';
import {
  BranchDto,
  CreateBranchDto,
  ListBranchesQueryDto,
  SlugAvailableQueryDto,
  SlugAvailableResponseDto,
  StoreSettingsDto,
  UpdateBranchDto,
  UpdateStoreSettingsDto,
} from './dto/index.js';
import { StoreService } from './store.service.js';
import type { StoreUserContext } from './store.types.js';

@ApiTags('Store & Branches')
@ApiBearerAuth()
@Controller()
export class StoreController {
  constructor(private readonly storeService: StoreService) {}

  @Get('branches')
  @ApiOperation({ summary: 'Filiallar ro\'yxati (C va S — faqat o\'z filiali)' })
  @ApiResponse({ status: 200, type: [BranchDto] })
  async listBranches(
    @CurrentUser() user: StoreUserContext,
    @Query() query: ListBranchesQueryDto,
  ): Promise<BranchDto[]> {
    return this.storeService.listBranches(user, Boolean(query.includeInactive));
  }

  @Post('branches')
  @Roles(Role.OWNER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Yangi filial qo\'shish (faqat OWNER)' })
  @ApiResponse({ status: 201, type: BranchDto })
  async createBranch(
    @CurrentUser() user: StoreUserContext,
    @Body() dto: CreateBranchDto,
  ): Promise<BranchDto> {
    return this.storeService.createBranch(user, dto);
  }

  @Patch('branches/:id')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Filialni tahrirlash / nofaol qilish (faqat OWNER)' })
  @ApiResponse({ status: 200, type: BranchDto })
  @ApiResponse({ status: 422, description: 'LAST_BRANCH yoki onlayn filial' })
  async updateBranch(
    @CurrentUser() user: StoreUserContext,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBranchDto,
  ): Promise<BranchDto> {
    return this.storeService.updateBranch(user, id, dto);
  }

  @Get('store')
  @ApiOperation({ summary: 'Do\'kon sozlamalari' })
  @ApiResponse({ status: 200, type: StoreSettingsDto })
  async getStore(@CurrentUser() user: StoreUserContext): Promise<StoreSettingsDto> {
    return this.storeService.getStore(user);
  }

  @Patch('store')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Do\'kon sozlamalarini o\'zgartirish (faqat OWNER)' })
  @ApiResponse({ status: 200, type: StoreSettingsDto })
  @ApiResponse({ status: 409, description: 'Slug band (CONFLICT)' })
  async updateStore(
    @CurrentUser() user: StoreUserContext,
    @Body() dto: UpdateStoreSettingsDto,
  ): Promise<StoreSettingsDto> {
    return this.storeService.updateStore(user, dto);
  }

  @Get('store/slug-available')
  @Roles(Role.OWNER)
  @ApiOperation({ summary: 'Vitrina slug bo\'shligini tekshirish' })
  @ApiResponse({ status: 200, type: SlugAvailableResponseDto })
  async slugAvailable(
    @CurrentUser() user: StoreUserContext,
    @Query() query: SlugAvailableQueryDto,
  ): Promise<SlugAvailableResponseDto> {
    return this.storeService.checkSlugAvailable(user, query.slug);
  }
}
