import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { ApiPaginatedResponse } from '../common/dto/pagination.dto.js';
import { StockService } from './stock.service.js';
import { CreateTransferDto, StockTransferDto, TransferQueryDto } from './dto/index.js';

/** Filiallararo ko'chirish — docs/api.md 4.6 (T-45). Faqat O, M, S; S — o'z filialidan. */
@ApiTags('Ombor — ko\'chirish')
@Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
@Controller('transfers')
export class TransfersController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @ApiOperation({ summary: 'Ko\'chirish hujjatlari ro\'yxati' })
  @ApiPaginatedResponse(StockTransferDto)
  list(@Query() query: TransferQueryDto) {
    return this.stockService.listTransfers(query);
  }

  @Post()
  @ApiOperation({
    summary: "Ko'chirish: manbadan −, qabul qiluvchiga + bitta tranzaksiyada; qoldiq yetmasa 422",
  })
  @ApiResponse({ status: 201, type: StockTransferDto })
  @ApiResponse({ status: 403, description: "Omborchi o'z filialidan emas → BRANCH_FORBIDDEN" })
  @ApiResponse({ status: 422, description: 'INSUFFICIENT_STOCK yoki INVALID_QUANTITY' })
  create(@Body() dto: CreateTransferDto) {
    return this.stockService.createTransfer(dto);
  }
}
