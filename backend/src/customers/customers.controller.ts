import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { CurrentUser, Roles } from '../common/decorators/index.js';
import {
  CreateCustomerDto,
  CustomerDto,
  CustomersListResponseDto,
  ListCustomersQueryDto,
  UpdateCustomerDto,
} from './dto/customers.dto.js';
import { CustomersService } from './customers.service.js';
import type { CustomerUserContext } from './customers.types.js';

@ApiTags('Customers')
@ApiBearerAuth()
@Controller('customers')
export class CustomersController {
  constructor(private readonly customersService: CustomersService) {}

  @Get()
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: 'Mijozlar ro\'yxati (hisoblangan qarz bilan)' })
  @ApiResponse({ status: 200, type: CustomersListResponseDto })
  async findAll(
    @CurrentUser() user: CustomerUserContext,
    @Query() query: ListCustomersQueryDto,
  ): Promise<CustomersListResponseDto> {
    return this.customersService.findAll(user, query);
  }

  @Post()
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Yangi mijoz qo\'shish (kassir debtLimit bera olmaydi)' })
  @ApiResponse({ status: 201, type: CustomerDto })
  async create(
    @CurrentUser() user: CustomerUserContext,
    @Body() dto: CreateCustomerDto,
  ): Promise<CustomerDto> {
    return this.customersService.create(user, dto);
  }

  @Get(':id')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: 'Mijoz ma\'lumotlari' })
  @ApiResponse({ status: 200, type: CustomerDto })
  async findOne(
    @CurrentUser() user: CustomerUserContext,
    @Param('id', ParseIntPipe) id: number,
  ): Promise<CustomerDto> {
    return this.customersService.findOne(user, id);
  }

  @Patch(':id')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: 'Mijozni tahrirlash (debtLimit — faqat OWNER, MANAGER)' })
  @ApiResponse({ status: 200, type: CustomerDto })
  async update(
    @CurrentUser() user: CustomerUserContext,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCustomerDto,
  ): Promise<CustomerDto> {
    return this.customersService.update(user, id, dto);
  }
}
