import { Body, Controller, Get, Param, ParseBoolPipe, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CatalogService } from './catalog.service.js';
import { CategoryDto, CreateCategoryDto, UpdateCategoryDto } from './dto/index.js';

/** Toifalar — docs/api.md 4.5 (T-14). Hamma ko'radi, O/M/S o'zgartiradi. */
@ApiTags('Katalog — toifalar')
@Controller('categories')
export class CategoriesController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @ApiOperation({ summary: 'Toifalar ro\'yxati (sortOrder bo\'yicha)' })
  @ApiQuery({ name: 'includeInactive', required: false, type: Boolean })
  @ApiResponse({ status: 200, type: [CategoryDto] })
  list(@Query('includeInactive', new ParseBoolPipe({ optional: true })) includeInactive?: boolean) {
    return this.catalogService.listCategories(includeInactive ?? false);
  }

  @Post()
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @ApiOperation({ summary: 'Yangi toifa yaratish' })
  @ApiResponse({ status: 201, type: CategoryDto })
  @ApiResponse({ status: 409, description: 'Bu nomdagi toifa allaqachon bor (CONFLICT)' })
  create(@Body() dto: CreateCategoryDto) {
    return this.catalogService.createCategory(dto);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @ApiOperation({ summary: 'Toifani tahrirlash yoki nofaol qilish' })
  @ApiResponse({ status: 200, type: CategoryDto })
  @ApiResponse({ status: 404, description: 'Toifa topilmadi' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateCategoryDto) {
    return this.catalogService.updateCategory(id, dto);
  }
}
