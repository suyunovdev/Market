import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../common/decorators/roles.decorator.js';
import { CurrentUser } from '../common/decorators/current-user.decorator.js';
import { AppException, ErrorCode } from '../common/errors.js';
import { CustomersService } from './customers.service.js';
import {
  CreateCustomerDto,
  ListCustomersDto,
  UpdateCustomerDto,
} from './dto/customer.dto.js';

/** Mijozlar va qarz daftar (T-28) — api.md 4.8 */
@ApiTags('Customers')
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  /** GET /api/customers?search=&hasDebt=&page=&pageSize= */
  @Get()
  @Roles('OWNER', 'MANAGER', 'CASHIER')
  findAll(@Query() query: ListCustomersDto) {
    return this.customersService.findAll(query);
  }

  /** POST /api/customers — kassir qarz limiti bera olmaydi */
  @Post()
  @Roles('OWNER', 'MANAGER', 'CASHIER')
  create(@Body() dto: CreateCustomerDto, @CurrentUser('role') role: string) {
    if (role === 'CASHIER' && dto.debtLimit !== undefined) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'Kassir qarz limitini bera olmaydi',
      );
    }
    return this.customersService.create(dto);
  }

  /** GET /api/customers/:id */
  @Get(':id')
  @Roles('OWNER', 'MANAGER', 'CASHIER')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.customersService.findOne(id);
  }

  /** PATCH /api/customers/:id — qarz limitini faqat egasi va menejer o'zgartiradi */
  @Patch(':id')
  @Roles('OWNER', 'MANAGER', 'CASHIER')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCustomerDto,
    @CurrentUser('role') role: string,
  ) {
    if (role === 'CASHIER' && dto.debtLimit !== undefined) {
      throw new AppException(
        ErrorCode.FORBIDDEN,
        HttpStatus.FORBIDDEN,
        'Kassir qarz limitini o\'zgartira olmaydi',
      );
    }
    return this.customersService.update(id, dto);
  }
}
