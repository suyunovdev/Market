import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CurrentUser, Roles, type CurrentUserPayload } from '../common/decorators/index.js';
import { Role } from '../generated/prisma/client.js';
import { ListSalesQueryDto, ReceiptDto, SalesListResponseDto } from './dto/sale-query.dto.js';
import { SalesQueryService, type SaleDetail } from './sales-query.service.js';

@ApiTags('Sales')
@ApiBearerAuth()
@Controller('sales')
export class SalesQueryController {
  constructor(private readonly salesQueryService: SalesQueryService) {}

  @Get()
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: "Sotuvlar ro'yxati (kassir — faqat o'z smenalari)" })
  @ApiResponse({ status: 200, type: SalesListResponseDto })
  async list(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: ListSalesQueryDto,
  ): Promise<SalesListResponseDto> {
    return this.salesQueryService.list(user, query);
  }

  @Get(':id')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: "Sotuv tafsilotlari (kassir — faqat o'z smenalari)" })
  @ApiResponse({ status: 200, description: 'Sotuv tafsilotlari' })
  @ApiResponse({ status: 404, description: 'Sotuv topilmadi' })
  async findById(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<SaleDetail> {
    return this.salesQueryService.findById(user, id);
  }

  @Get(':id/receipt')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: 'Chop etish uchun chek' })
  @ApiResponse({ status: 200, type: ReceiptDto })
  @ApiResponse({ status: 404, description: 'Sotuv topilmadi' })
  async getReceipt(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<ReceiptDto> {
    return this.salesQueryService.getReceipt(user, id);
  }
}
