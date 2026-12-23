import { Body, Controller, Headers, HttpStatus, Post, Res } from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser, Roles, type CurrentUserPayload } from '../common/decorators/index.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { Role } from '../generated/prisma/client.js';
import { CreateSaleDto, SaleDto } from './dto/index.js';
import { SalesService } from './sales.service.js';

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** T-06 merge bo'lgach @IdempotencyKey() dekoratori bilan almashtiriladi. */
function assertIdempotencyKey(rawHeader: string | string[] | undefined): string {
  const value = typeof rawHeader === 'string' ? rawHeader.trim() : '';
  if (!value || !UUID_REGEX.test(value)) {
    throw new AppException(
      ErrorCode.VALIDATION_ERROR,
      HttpStatus.BAD_REQUEST,
      "Idempotency-Key sarlavhasi majburiy va UUID formatida bo'lishi kerak",
      {
        fields: [
          {
            field: 'Idempotency-Key',
            message: "To'g'ri UUID yuboring",
          },
        ],
      },
    );
  }
  return value;
}

@ApiTags('Sales')
@ApiBearerAuth()
@Controller('sales')
export class SalesController {
  constructor(private readonly salesService: SalesService) {}

  @Post()
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiHeader({
    name: 'Idempotency-Key',
    required: true,
    description: 'Dublikat sotuvdan himoya qiluvchi UUID',
  })
  @ApiOperation({ summary: 'Yangi sotuv yaratish (kassa cheki)' })
  @ApiResponse({ status: 201, description: 'Sotuv yaratildi', type: SaleDto })
  @ApiResponse({ status: 200, description: 'Takror Idempotency-Key: avvalgi sotuv qaytdi', type: SaleDto })
  @ApiResponse({ status: 400, description: "Validatsiya yoki Idempotency-Key xatosi" })
  @ApiResponse({ status: 403, description: "Ruxsat yo'q" })
  @ApiResponse({ status: 422, description: 'Biznes qoida buzildi' })
  async create(
    @CurrentUser() user: CurrentUserPayload,
    @Headers('idempotency-key') rawKey: string | string[] | undefined,
    @Body() dto: CreateSaleDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SaleDto> {
    const idempotencyKey = assertIdempotencyKey(rawKey);
    const { sale, isDuplicate } = await this.salesService.create(user, idempotencyKey, dto);
    res.status(isDuplicate ? HttpStatus.OK : HttpStatus.CREATED);
    return sale;
  }
}
