import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { ApiPaginatedResponse } from '../common/dto/pagination.dto.js';
import { StockService } from './stock.service.js';
import {
  CreateInventoryDto,
  InventoryDto,
  InventoryQueryDto,
  PatchInventoryItemsDto,
} from './dto/index.js';

/**
 * Inventarizatsiya — docs/api.md 4.6 (T-32).
 * O, M, S hujjat bilan ishlaydi; yakunlash va bekor qilish — faqat O, M (metod ustidagi @Roles).
 */
@ApiTags('Ombor — inventarizatsiya')
@Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
@Controller('inventories')
export class InventoriesController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @ApiOperation({ summary: 'Inventarizatsiyalar ro\'yxati (items bo\'sh)' })
  @ApiPaginatedResponse(InventoryDto)
  list(@Query() query: InventoryQueryDto) {
    return this.stockService.listInventories(query);
  }

  @Post()
  @ApiOperation({ summary: 'Yangi inventarizatsiya (DRAFT, qatorlar bilan). Ochiq DRAFT bor → 409' })
  @ApiResponse({ status: 201, type: InventoryDto })
  @ApiResponse({ status: 409, description: 'Bu filialda ochiq inventarizatsiya bor' })
  create(@Body() dto: CreateInventoryDto) {
    return this.stockService.createInventory(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta inventarizatsiya (currentQty — hozirgi qoldiq)' })
  @ApiResponse({ status: 200, type: InventoryDto })
  getOne(@Param('id', ParseIntPipe) id: number) {
    return this.stockService.getInventory(id);
  }

  @Patch(':id/items')
  @ApiOperation({ summary: 'Sanash: countedQty saqlanadi. Faqat DRAFT, qisman saqlash mumkin' })
  @ApiResponse({ status: 200, type: InventoryDto })
  @ApiResponse({ status: 422, description: 'DOCUMENT_NOT_DRAFT' })
  patchItems(@Param('id', ParseIntPipe) id: number, @Body() dto: PatchInventoryItemsDto) {
    return this.stockService.patchInventoryItems(id, dto);
  }

  @Post(':id/complete')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: "Yakunlash: farqlar qoldiqqa ADJUSTMENT bo'lib tushadi" })
  @ApiResponse({ status: 201, type: InventoryDto })
  @ApiResponse({ status: 422, description: 'INVENTORY_NOT_COUNTED yoki DOCUMENT_NOT_DRAFT' })
  complete(@Param('id', ParseIntPipe) id: number) {
    return this.stockService.completeInventory(id);
  }

  @Post(':id/cancel')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'DRAFT inventarizatsiyani bekor qilish' })
  @ApiResponse({ status: 201, type: InventoryDto })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.stockService.cancelInventory(id);
  }
}
