import {
  Body,
  Controller,
  Get,
  Headers,
  HttpStatus,
  Param,
  ParseIntPipe,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser, Roles, type CurrentUserPayload } from '../common/decorators/index.js';
import { ApiPaginatedResponse, type Paginated } from '../common/dto/pagination.dto.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';
import { CreateReturnDto, ListReturnsQueryDto, SaleReturnDto } from './dto/return.dto.js';
import { ReturnsService, type ReturnReceipt } from './returns.service.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** T-06 merge bo'lgach @IdempotencyKey() dekoratori bilan almashtiriladi. */
function assertIdempotencyKey(rawHeader: string | string[] | undefined): string {
  const value = typeof rawHeader === 'string' ? rawHeader.trim() : '';
  if (!value || !UUID_REGEX.test(value)) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Idempotency-Key sarlavhasi majburiy va UUID formatida bo'lishi kerak",
      { fields: [{ field: 'Idempotency-Key', message: "To'g'ri UUID yuboring" }] },
    );
  }
  return value;
}

@ApiTags('Returns')
@ApiBearerAuth()
@Controller()
export class ReturnsController {
  constructor(private readonly returnsService: ReturnsService) {}

  @Post('sales/:id/returns')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiHeader({
    name: 'Idempotency-Key',
    required: true,
    description: 'Dublikat qaytarishdan himoya qiluvchi UUID',
  })
  @ApiOperation({ summary: 'Sotuvdan tovar qaytarish' })
  @ApiResponse({ status: 201, type: SaleReturnDto })
  @ApiResponse({ status: 200, description: 'Takror Idempotency-Key', type: SaleReturnDto })
  @ApiResponse({ status: 422, description: 'Biznes qoida buzildi' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) saleId: number,
    @Headers('idempotency-key') rawKey: string | string[] | undefined,
    @Body() dto: CreateReturnDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SaleReturnDto> {
    const idempotencyKey = assertIdempotencyKey(rawKey);
    const { saleReturn, isDuplicate } = await this.returnsService.create(
      user,
      saleId,
      idempotencyKey,
      dto,
    );
    res.status(isDuplicate ? HttpStatus.OK : HttpStatus.CREATED);
    return saleReturn;
  }

  @Get('sales/:id/returns')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: "Sotuv bo'yicha qaytarishlar" })
  @ApiResponse({ status: 200, type: [SaleReturnDto] })
  async findBySale(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) saleId: number,
  ): Promise<SaleReturnDto[]> {
    return this.returnsService.findBySale(user, saleId);
  }

  @Get('returns')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: "Barcha qaytarishlar ro'yxati" })
  @ApiPaginatedResponse(SaleReturnDto)
  async list(
    @CurrentUser() user: CurrentUserPayload,
    @Query() query: ListReturnsQueryDto,
  ): Promise<Paginated<SaleReturnDto>> {
    return this.returnsService.list(user, query);
  }

  @Get('returns/:id/receipt')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: 'Qaytarish cheki (summalar manfiy)' })
  @ApiResponse({ status: 200, description: 'Qaytarish cheki' })
  async getReceipt(
    @CurrentUser() user: CurrentUserPayload,
    @Param('id', ParseIntPipe) returnId: number,
  ): Promise<ReturnReceipt> {
    return this.returnsService.getReceipt(user, returnId);
  }
}
