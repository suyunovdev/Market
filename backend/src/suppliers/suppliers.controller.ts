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
  CreateSupplierDto,
  ListSuppliersQueryDto,
  SupplierDto,
  SuppliersListResponseDto,
  UpdateSupplierDto,
  type SupplierUserContext,
} from './dto/suppliers.dto.js';
import { SuppliersService } from './suppliers.service.js';

@ApiTags('Suppliers')
@ApiBearerAuth()
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  @Get()
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @ApiOperation({ summary: 'Yetkazib beruvchilar ro\'yxati (hisoblangan qarzimiz bilan)' })
  @ApiResponse({ status: 200, type: SuppliersListResponseDto })
  async findAll(
    @CurrentUser() user: SupplierUserContext,
    @Query() query: ListSuppliersQueryDto,
  ): Promise<SuppliersListResponseDto> {
    return this.suppliersService.findAll(user, query);
  }

  @Post()
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Yangi yetkazib beruvchi qo\'shish' })
  @ApiResponse({ status: 201, type: SupplierDto })
  async create(
    @CurrentUser() user: SupplierUserContext,
    @Body() dto: CreateSupplierDto,
  ): Promise<SupplierDto> {
    return this.suppliersService.create(user, dto);
  }

  @Get(':id')
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @ApiOperation({ summary: 'Yetkazib beruvchi ma\'lumotlari' })
  @ApiResponse({ status: 200, type: SupplierDto })
  async findOne(
    @CurrentUser() user: SupplierUserContext,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SupplierDto> {
    return this.suppliersService.findOne(user, id);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @ApiOperation({ summary: 'Yetkazib beruvchini tahrirlash' })
  @ApiResponse({ status: 200, type: SupplierDto })
  async update(
    @CurrentUser() user: SupplierUserContext,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateSupplierDto,
  ): Promise<SupplierDto> {
    return this.suppliersService.update(user, id, dto);
  }
}
