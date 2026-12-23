import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator.js';
import { SuppliersService } from './suppliers.service.js';
import {
  CreateSupplierDto,
  ListSuppliersDto,
  UpdateSupplierDto,
} from './dto/supplier.dto.js';

/** Yetkazib beruvchilar (T-28) — api.md 4.9 */
@ApiTags('Suppliers')
@Controller('suppliers')
export class SuppliersController {
  constructor(private readonly suppliersService: SuppliersService) {}

  /** GET /api/suppliers?search=&page=&pageSize= */
  @Get()
  @Roles('OWNER', 'MANAGER', 'STOREKEEPER')
  findAll(@Query() query: ListSuppliersDto) {
    return this.suppliersService.findAll(query);
  }

  /** POST /api/suppliers */
  @Post()
  @Roles('OWNER', 'MANAGER', 'STOREKEEPER')
  create(@Body() dto: CreateSupplierDto) {
    return this.suppliersService.create(dto);
  }

  /** GET /api/suppliers/:id */
  @Get(':id')
  @Roles('OWNER', 'MANAGER', 'STOREKEEPER')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.suppliersService.findOne(id);
  }

  /** PATCH /api/suppliers/:id */
  @Patch(':id')
  @Roles('OWNER', 'MANAGER', 'STOREKEEPER')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSupplierDto) {
    return this.suppliersService.update(id, dto);
  }
}
