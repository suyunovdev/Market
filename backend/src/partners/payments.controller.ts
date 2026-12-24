import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiHeader, ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { PaymentsService } from './payments.service.js';
import {
  CreatePaymentDto,
  CreateSupplierPaymentDto,
  LedgerQueryDto,
} from './dto/payment.dto.js';

/** Mijoz qarz to'lovlari va daftari (T-35) — api.md 4.8 */
@ApiTags('Customers')
@Controller('customers')
export class CustomerPaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /** GET /api/customers/:id/ledger?from=&to= */
  @Get(':id/ledger')
  @Roles('OWNER', 'MANAGER', 'CASHIER')
  ledger(@Param('id', ParseIntPipe) id: number, @Query() query: LedgerQueryDto) {
    return this.paymentsService.customerLedger(id, query);
  }

  /** POST /api/customers/:id/payments — Idempotency-Key majburiy */
  @Post(':id/payments')
  @Roles('OWNER', 'MANAGER', 'CASHIER')
  @ApiHeader({ name: 'Idempotency-Key', required: true })
  create(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreatePaymentDto,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @CurrentUser('id') userId: number,
  ) {
    return this.paymentsService.createCustomerPayment(id, dto, idempotencyKey, userId);
  }

  /** GET /api/customers/:id/payments */
  @Get(':id/payments')
  @Roles('OWNER', 'MANAGER', 'CASHIER')
  list(@Param('id', ParseIntPipe) id: number, @Query() query: LedgerQueryDto) {
    return this.paymentsService.listCustomerPayments(id, query);
  }
}

/** Yetkazib beruvchi to'lovlari va daftari (T-35) — api.md 4.9 */
@ApiTags('Suppliers')
@Controller('suppliers')
export class SupplierPaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  /** GET /api/suppliers/:id/ledger?from=&to= */
  @Get(':id/ledger')
  @Roles('OWNER', 'MANAGER', 'STOREKEEPER')
  ledger(@Param('id', ParseIntPipe) id: number, @Query() query: LedgerQueryDto) {
    return this.paymentsService.supplierLedger(id, query);
  }

  /** POST /api/suppliers/:id/payments */
  @Post(':id/payments')
  @Roles('OWNER', 'MANAGER')
  @ApiHeader({ name: 'Idempotency-Key', required: false })
  create(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CreateSupplierPaymentDto,
    @Headers('idempotency-key') idempotencyKey: string | undefined,
    @CurrentUser('id') userId: number,
  ) {
    return this.paymentsService.createSupplierPayment(id, dto, idempotencyKey, userId);
  }
}
