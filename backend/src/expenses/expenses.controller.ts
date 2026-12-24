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
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Role } from '../generated/prisma/client.js';
import { CurrentUser, Roles } from '../common/decorators/index.js';
import {
  CancelExpenseDto,
  CreateExpenseCategoryDto,
  CreateExpenseDto,
  ExpenseCategoriesQueryDto,
  ExpenseCategoryDto,
  ExpenseDto,
  ExpensesListResponseDto,
  ListExpensesQueryDto,
  UpdateExpenseCategoryDto,
} from './dto/index.js';
import { ExpensesService } from './expenses.service.js';
import type { ExpenseUserContext } from './expenses.types.js';

@ApiTags('Expenses')
@ApiBearerAuth()
@Controller()
export class ExpensesController {
  constructor(private readonly expensesService: ExpensesService) {}

  @Get('expense-categories')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @ApiOperation({ summary: 'Xarajat toifalari ro\'yxati' })
  @ApiResponse({ status: 200, type: [ExpenseCategoryDto] })
  async listCategories(
    @CurrentUser() user: ExpenseUserContext,
    @Query() query: ExpenseCategoriesQueryDto,
  ): Promise<ExpenseCategoryDto[]> {
    return this.expensesService.listCategories(user, Boolean(query.includeInactive));
  }

  @Post('expense-categories')
  @Roles(Role.OWNER, Role.MANAGER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Yangi xarajat toifasi yaratish' })
  @ApiResponse({ status: 201, type: ExpenseCategoryDto })
  @ApiResponse({ status: 409, description: 'Bunday nomli toifa mavjud' })
  async createCategory(
    @CurrentUser() user: ExpenseUserContext,
    @Body() dto: CreateExpenseCategoryDto,
  ): Promise<ExpenseCategoryDto> {
    return this.expensesService.createCategory(user, dto);
  }

  @Patch('expense-categories/:id')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Xarajat toifasini tahrirlash' })
  @ApiResponse({ status: 200, type: ExpenseCategoryDto })
  @ApiResponse({ status: 404, description: 'Toifa topilmadi' })
  @ApiResponse({ status: 409, description: 'Bunday nomli toifa mavjud' })
  async updateCategory(
    @CurrentUser() user: ExpenseUserContext,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateExpenseCategoryDto,
  ): Promise<ExpenseCategoryDto> {
    return this.expensesService.updateCategory(user, id, dto);
  }

  @Get('expenses')
  @Roles(Role.OWNER, Role.MANAGER)
  @ApiOperation({ summary: 'Xarajatlar ro\'yxati va jami summalar (bekor qilinganlarsiz)' })
  @ApiResponse({ status: 200, type: ExpensesListResponseDto })
  async listExpenses(
    @CurrentUser() user: ExpenseUserContext,
    @Query() query: ListExpensesQueryDto,
  ): Promise<ExpensesListResponseDto> {
    return this.expensesService.listExpenses(user, query);
  }

  @Post('expenses')
  @Roles(Role.OWNER, Role.MANAGER, Role.CASHIER)
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Yangi xarajat qo\'shish' })
  @ApiResponse({ status: 201, type: ExpenseDto })
  @ApiResponse({ status: 403, description: 'Kassir faqat o\'z smenasidan naqd xarajat qo\'sha oladi' })
  @ApiResponse({ status: 422, description: 'Ochiq smena talab qilinadi (SHIFT_REQUIRED)' })
  async createExpense(
    @CurrentUser() user: ExpenseUserContext,
    @Body() dto: CreateExpenseDto,
  ): Promise<ExpenseDto> {
    return this.expensesService.createExpense(user, dto);
  }

  @Post('expenses/:id/cancel')
  @Roles(Role.OWNER)
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Xarajatni bekor qilish (faqat OWNER, sabab majburiy)' })
  @ApiResponse({ status: 200, type: ExpenseDto })
  @ApiResponse({ status: 403, description: 'Faqat OWNER bekor qila oladi' })
  @ApiResponse({ status: 404, description: 'Xarajat topilmadi' })
  @ApiResponse({ status: 422, description: 'Xarajat allaqachon bekor qilingan' })
  async cancelExpense(
    @CurrentUser() user: ExpenseUserContext,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: CancelExpenseDto,
  ): Promise<ExpenseDto> {
    return this.expensesService.cancelExpense(user, id, dto);
  }
}
