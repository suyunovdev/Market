import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import { PaymentMethod, type PaymentMethodType } from '../expenses.types.js';
import { ExpenseCategoryDto } from './expense-category.dto.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class BranchShortDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Asosiy filial' })
  name!: string;
}

export class UserShortDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Aliyev Jasur' })
  fullName!: string;
}

export class CreateExpenseDto {
  @ApiProperty({ example: 1, description: 'Filial ID' })
  @Type(() => Number)
  @IsInt({ message: 'Filial ID butun son bo\'lishi kerak' })
  @Min(1, { message: 'Filial ID noto\'g\'ri' })
  branchId!: number;

  @ApiProperty({ example: 4, description: 'Xarajat toifasi ID' })
  @Type(() => Number)
  @IsInt({ message: 'Toifa ID butun son bo\'lishi kerak' })
  @Min(1, { message: 'Toifa ID noto\'g\'ri' })
  categoryId!: number;

  @ApiProperty({ example: 50000, description: 'Xarajat summasi (butun so\'m, > 0)' })
  @Type(() => Number)
  @IsInt({ message: 'Summa butun so\'mda bo\'lishi kerak' })
  @Min(1, { message: 'Summa 0 dan katta bo\'lishi kerak' })
  amount!: number;

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.CASH })
  @IsEnum(PaymentMethod, { message: 'To\'lov usuli noto\'g\'ri (CASH, CARD, TRANSFER)' })
  method!: PaymentMethodType;

  @ApiPropertyOptional({
    example: '2027-01-16',
    description: 'Xarajat sanasi (YYYY-MM-DD, Toshkent kuni). Berilmasa — bugun.',
  })
  @IsOptional()
  @IsString()
  @Matches(DATE_REGEX, { message: 'Sana formati YYYY-MM-DD bo\'lishi kerak' })
  spentAt?: string;

  @ApiPropertyOptional({
    example: true,
    description: 'Kassadagi joriy ochiq smenadan olindimi (CASH bilan ishlatiladi)',
  })
  @IsOptional()
  @IsBoolean()
  fromShift?: boolean;

  @ApiPropertyOptional({ example: 'Tovar tashish uchun taksi' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(300, { message: 'Izoh 300 belgidan oshmasligi kerak' })
  note?: string;
}

export class CancelExpenseDto {
  @ApiProperty({ example: 'Xato summa kiritilgan', description: 'Bekor qilish sababi (majburiy)' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Bekor qilish sababi majburiy' })
  @MaxLength(300, { message: 'Sabab 300 belgidan oshmasligi kerak' })
  reason!: string;
}

export class ListExpensesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;

  @ApiPropertyOptional({ example: 4 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId?: number;

  @ApiPropertyOptional({ example: '2027-01-01', description: 'Boshlanish sanasi (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  @Matches(DATE_REGEX, { message: 'from sana formati YYYY-MM-DD bo\'lishi kerak' })
  from?: string;

  @ApiPropertyOptional({ example: '2027-01-31', description: 'Tugash sanasi (YYYY-MM-DD)' })
  @IsOptional()
  @IsString()
  @Matches(DATE_REGEX, { message: 'to sana formati YYYY-MM-DD bo\'lishi kerak' })
  to?: string;

  @ApiPropertyOptional({ default: false, description: 'Bekor qilingan xarajatlarni ro\'yxatda ko\'rsatish' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  includeCancelled?: boolean;
}

export class ExpenseDto {
  @ApiProperty({ example: 12 })
  id!: number;

  @ApiProperty({ type: BranchShortDto })
  branch!: BranchShortDto;

  @ApiProperty({ type: ExpenseCategoryDto })
  category!: ExpenseCategoryDto;

  @ApiProperty({ example: 50000 })
  amount!: number;

  @ApiProperty({ enum: PaymentMethod, example: PaymentMethod.CASH })
  method!: PaymentMethodType;

  @ApiPropertyOptional({ nullable: true, example: 7 })
  shiftId!: number | null;

  @ApiProperty({ example: '2027-01-16' })
  spentAt!: string;

  @ApiPropertyOptional({ nullable: true, example: 'Tovar tashish uchun taksi' })
  note!: string | null;

  @ApiProperty({ type: UserShortDto })
  createdBy!: UserShortDto;

  @ApiPropertyOptional({ nullable: true, example: null })
  cancelledAt!: string | null;

  @ApiPropertyOptional({ nullable: true, example: null })
  cancelReason!: string | null;

  @ApiProperty({ example: '2027-01-16T05:10:00.000Z' })
  createdAt!: string;
}

export class ExpenseCategoryTotalDto {
  @ApiProperty({ example: 4 })
  categoryId!: number;

  @ApiProperty({ example: 'Transport' })
  name!: string;

  @ApiProperty({ example: 150000 })
  amount!: number;
}

export class ExpenseTotalsDto {
  @ApiProperty({ example: 450000 })
  amount!: number;

  @ApiProperty({ type: [ExpenseCategoryTotalDto] })
  byCategory!: ExpenseCategoryTotalDto[];
}

export class ExpensesListResponseDto {
  @ApiProperty({ type: [ExpenseDto] })
  items!: ExpenseDto[];

  @ApiProperty({ example: 1 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  pageSize!: number;

  @ApiProperty({ type: ExpenseTotalsDto })
  totals!: ExpenseTotalsDto;
}
