import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { ApiOperation, ApiQuery, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { ApiPaginatedResponse } from '../common/dto/pagination.dto.js';
import { CatalogService } from './catalog.service.js';
import {
  CreateProductDto,
  ProductDto,
  ProductQueryDto,
  UpdateProductDto,
} from './dto/index.js';

/** Tovarlar — docs/api.md 4.5 (T-14). Hamma ko'radi, O/M/S o'zgartiradi. */
@ApiTags('Katalog — tovarlar')
@Controller('products')
export class ProductsController {
  constructor(private readonly catalogService: CatalogService) {}

  @Get()
  @ApiOperation({ summary: 'Tovarlar ro\'yxati (qidiruv, filtr, sahifa)' })
  @ApiPaginatedResponse(ProductDto)
  async list(@Query() query: ProductQueryDto) {
    const { items, total } = await this.catalogService.listProducts(query);
    return { items, total, page: query.page, pageSize: query.pageSize };
  }

  // MUHIM: `by-barcode` marshruti `:id` dan OLDIN turishi kerak.
  @Get('by-barcode/:barcode')
  @ApiOperation({ summary: 'Shtrix-kod bo\'yicha tovar topish (kassa skaneri uchun)' })
  @ApiQuery({ name: 'branchId', required: false, type: Number })
  @ApiResponse({ status: 200, type: ProductDto })
  @ApiResponse({ status: 404, description: 'Tovar topilmadi' })
  byBarcode(
    @Param('barcode') barcode: string,
    @Query('branchId', new ParseIntPipe({ optional: true })) branchId?: number,
  ) {
    return this.catalogService.findByBarcode(barcode, branchId);
  }

  // T-44: import shabloni ham `:id` dan OLDIN turishi kerak, aks holda "import" id deb o'qilardi.
  @Get('import/template')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Import uchun namunaviy .xlsx fayl' })
  @ApiResponse({ status: 200, description: '.xlsx fayl (2 ta misol qator bilan)' })
  async importTemplate(@Res({ passthrough: true }) res: Response): Promise<StreamableFile> {
    const buffer = await this.catalogService.importTemplate();
    res.set({
      'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'Content-Disposition': 'attachment; filename="mahsulotlar-shablon.xlsx"',
    });
    return new StreamableFile(buffer);
  }

  @Post()
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @ApiOperation({ summary: 'Yangi tovar yaratish' })
  @ApiResponse({ status: 201, type: ProductDto })
  @ApiResponse({ status: 409, description: 'Shtrix-kod yoki artikul band (BARCODE_TAKEN)' })
  @ApiResponse({ status: 422, description: 'Miqdor birlikka mos emas (INVALID_QUANTITY)' })
  create(@Body() dto: CreateProductDto) {
    return this.catalogService.createProduct(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta tovar' })
  @ApiQuery({ name: 'branchId', required: false, type: Number })
  @ApiResponse({ status: 200, type: ProductDto })
  @ApiResponse({ status: 404, description: 'Tovar topilmadi' })
  getOne(
    @Param('id', ParseIntPipe) id: number,
    @Query('branchId', new ParseIntPipe({ optional: true })) branchId?: number,
  ) {
    return this.catalogService.getProduct(id, branchId);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @ApiOperation({ summary: 'Tovarni tahrirlash (narx o\'zgarsa — auditga yoziladi)' })
  @ApiResponse({ status: 200, type: ProductDto })
  @ApiResponse({ status: 404, description: 'Tovar topilmadi' })
  @ApiResponse({ status: 409, description: 'Shtrix-kod yoki artikul band (BARCODE_TAKEN)' })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateProductDto) {
    return this.catalogService.updateProduct(id, dto);
  }

  @Post(':id/generate-barcode')
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @ApiOperation({ summary: 'Ichki EAN-13 shtrix-kod yaratish' })
  @ApiResponse({ status: 201, type: ProductDto })
  @ApiResponse({ status: 404, description: 'Tovar topilmadi' })
  @ApiResponse({ status: 409, description: 'Tovarning shtrix-kodi allaqachon bor' })
  generateBarcode(@Param('id', ParseIntPipe) id: number) {
    return this.catalogService.generateBarcode(id);
  }
}
