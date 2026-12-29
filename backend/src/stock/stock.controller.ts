import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query } from '@nestjs/common';
import {
  ApiExtraModels,
  ApiOkResponse,
  ApiOperation,
  ApiResponse,
  ApiTags,
  getSchemaPath,
} from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { Roles } from '../common/decorators/roles.decorator.js';
import { ApiPaginatedResponse, PaginatedDto } from '../common/dto/pagination.dto.js';
import { StockService } from './stock.service.js';
import {
  CreateReceiptDto,
  PosCatalogQueryDto,
  PosProductDto,
  ReceiptQueryDto,
  StockListQueryDto,
  StockListResponseDto,
  StockMovementQueryDto,
  StockMovementRowDto,
  StockReceiptDto,
  StockRowDto,
  StockTotalsDto,
} from './dto/index.js';

/** Qoldiq va harakatlar — docs/api.md 4.6 (T-27). Hamma ko'radi; CASHIER tannarxni ko'rmaydi. */
@ApiTags('Ombor — qoldiq')
@Controller('stock')
export class StockController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @ApiOperation({ summary: "Qoldiq ro'yxati (filial, qidiruv, toifa, kam qoldi) + totals.value" })
  @ApiExtraModels(PaginatedDto, StockRowDto, StockTotalsDto)
  @ApiOkResponse({
    description: "Sahifalangan ro'yxat + totals (value — faqat OWNER)",
    schema: {
      allOf: [
        { $ref: getSchemaPath(PaginatedDto) },
        {
          properties: {
            items: { type: 'array', items: { $ref: getSchemaPath(StockRowDto) } },
            totals: { $ref: getSchemaPath(StockTotalsDto) },
          },
        },
      ],
    },
  })
  list(@Query() query: StockListQueryDto): Promise<StockListResponseDto> {
    return this.stockService.listStock(query);
  }

  @Get('movements')
  @Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
  @ApiOperation({ summary: "Qoldiq harakatlari tarixi (yangisi birinchi)" })
  @ApiPaginatedResponse(StockMovementRowDto)
  movements(@Query() query: StockMovementQueryDto) {
    return this.stockService.listMovements(query);
  }
}

/** Kassa katalogi — T-27, 5 000 tovarda ham bitta so'rov. */
@ApiTags('Kassa — katalog')
@Controller('pos')
export class PosCatalogController {
  constructor(private readonly stockService: StockService) {}

  @Get('catalog')
  @ApiOperation({ summary: 'Kassa uchun faol tovarlar (available bilan)' })
  @ApiResponse({ status: 200, type: [PosProductDto] })
  catalog(@Query() query: PosCatalogQueryDto) {
    return this.stockService.listPosCatalog(query.branchId);
  }
}

/** Kirim (prixod) hujjatlari — docs/api.md 4.6 (T-27). */
@ApiTags('Ombor — kirim')
@Roles(Role.OWNER, Role.MANAGER, Role.STOREKEEPER)
@Controller('receipts')
export class ReceiptsController {
  constructor(private readonly stockService: StockService) {}

  @Get()
  @ApiOperation({ summary: "Kirim hujjatlari ro'yxati" })
  @ApiPaginatedResponse(StockReceiptDto)
  list(@Query() query: ReceiptQueryDto) {
    return this.stockService.listReceipts(query);
  }

  @Post()
  @ApiOperation({ summary: 'Yangi kirim (DRAFT)' })
  @ApiResponse({ status: 201, type: StockReceiptDto })
  create(@Body() dto: CreateReceiptDto) {
    return this.stockService.createReceipt(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Bitta kirim hujjati' })
  @ApiResponse({ status: 200, type: StockReceiptDto })
  getOne(@Param('id', ParseIntPipe) id: number) {
    return this.stockService.getReceipt(id);
  }

  @Put(':id')
  @ApiOperation({ summary: "Kirimni to'liq almashtirish (faqat DRAFT → 422 DOCUMENT_NOT_DRAFT)" })
  @ApiResponse({ status: 200, type: StockReceiptDto })
  replace(@Param('id', ParseIntPipe) id: number, @Body() dto: CreateReceiptDto) {
    return this.stockService.replaceReceipt(id, dto);
  }

  @Post(':id/post')
  @ApiOperation({ summary: "Kirimni o'tkazish: qoldiq oshadi, tannarx qayta hisoblanadi" })
  @ApiResponse({ status: 201, type: StockReceiptDto })
  post(@Param('id', ParseIntPipe) id: number) {
    return this.stockService.postReceipt(id);
  }

  @Post(':id/cancel')
  @ApiOperation({ summary: 'DRAFT kirimni bekor qilish' })
  @ApiResponse({ status: 201, type: StockReceiptDto })
  cancel(@Param('id', ParseIntPipe) id: number) {
    return this.stockService.cancelReceipt(id);
  }
}
