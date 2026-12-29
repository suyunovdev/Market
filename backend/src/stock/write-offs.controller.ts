import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { ApiPaginatedResponse } from '../common/dto/pagination.dto.js';
import { StockService } from './stock.service.js';
import { CreateWriteOffDto, WriteOffDto, WriteOffQueryDto } from './dto/index.js';

/** Hisobdan chiqarish — docs/api.md 4.6 (T-32). Faqat O, M, S. */
@ApiTags('Ombor — hisobdan chiqarish')
@Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
@Controller('write-offs')
export class WriteOffsController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @ApiOperation({ summary: 'Hisobdan chiqarish hujjatlari ro\'yxati' })
  @ApiPaginatedResponse(WriteOffDto)
  list(@Query() query: WriteOffQueryDto) {
    return this.stockService.listWriteOffs(query);
  }

  @Post()
  @ApiOperation({
    summary: "Hisobdan chiqarish: qoldiqdan ayiradi, sababi saqlanadi (manfiyga tushmaydi)",
  })
  @ApiResponse({ status: 201, type: WriteOffDto })
  @ApiResponse({ status: 422, description: 'INSUFFICIENT_STOCK yoki INVALID_QUANTITY' })
  create(@Body() dto: CreateWriteOffDto) {
    return this.stockService.createWriteOff(dto);
  }
}
