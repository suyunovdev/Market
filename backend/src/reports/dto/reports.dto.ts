import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, Max, Min } from 'class-validator';
import type { ProductUnit, ReportFormat, TopProductsSort } from '../reports.types.js';

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

// --- Query DTOs ---

export class SummaryQueryDto {
  @ApiPropertyOptional({ example: '2027-01-20', description: 'Toshkent kuni (YYYY-MM-DD). Berilmasa — bugun.' })
  @IsOptional()
  @IsString()
  @Matches(DATE_REGEX, { message: 'date formati YYYY-MM-DD bo\'lishi kerak' })
  date?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;
}

export class DateRangeBranchQueryDto {
  @ApiProperty({ example: '2027-01-01', description: 'Boshlanish sanasi (YYYY-MM-DD)' })
  @IsString()
  @Matches(DATE_REGEX, { message: 'from formati YYYY-MM-DD bo\'lishi kerak' })
  from!: string;

  @ApiProperty({ example: '2027-01-20', description: 'Tugash sanasi (YYYY-MM-DD)' })
  @IsString()
  @Matches(DATE_REGEX, { message: 'to formati YYYY-MM-DD bo\'lishi kerak' })
  to!: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;
}

export class SalesDailyQueryDto extends DateRangeBranchQueryDto {
  @ApiPropertyOptional({ enum: ['json', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'xlsx'])
  format?: ReportFormat;
}

export class TopProductsQueryDto extends DateRangeBranchQueryDto {
  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiPropertyOptional({ enum: ['revenue', 'quantity'], default: 'revenue' })
  @IsOptional()
  @IsIn(['revenue', 'quantity'])
  sort?: TopProductsSort;

  @ApiPropertyOptional({ enum: ['json', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'xlsx'])
  format?: ReportFormat;
}

export class BranchFilterQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;
}

export class LowStockQueryDto extends BranchFilterQueryDto {
  @ApiPropertyOptional({ enum: ['json', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'xlsx'])
  format?: ReportFormat;
}

export class DebtorsQueryDto {
  @ApiPropertyOptional({ enum: ['json', 'xlsx'], default: 'json' })
  @IsOptional()
  @IsIn(['json', 'xlsx'])
  format?: ReportFormat;
}

// --- Response DTOs ---

export class ByMethodDto {
  @ApiProperty({ example: 500000 })
  cash!: number;

  @ApiProperty({ example: 300000 })
  card!: number;

  @ApiProperty({ example: 150000 })
  transfer!: number;

  @ApiProperty({ example: 50000 })
  debt!: number;
}

export class ReportSummaryDto {
  @ApiProperty({ example: '2027-01-20' })
  date!: string;

  @ApiProperty({ example: 18 })
  salesCount!: number;

  @ApiProperty({ example: 1000000 })
  revenue!: number;

  @ApiProperty({ example: 55556 })
  avgCheck!: number;

  @ApiProperty({ example: 20000 })
  discounts!: number;

  @ApiProperty({ type: ByMethodDto })
  byMethod!: ByMethodDto;

  @ApiProperty({ example: 50000 })
  returns!: number;

  @ApiProperty({ example: 950000 })
  net!: number;

  @ApiProperty({ example: 200000 })
  customerPayments!: number;

  @ApiProperty({ example: 120000 })
  expenses!: number;

  @ApiPropertyOptional({ nullable: true, example: 250000, description: 'Faqat OWNER uchun (MANAGER uchun null)' })
  grossProfit!: number | null;
}

export class SalesDailyRowDto {
  @ApiProperty({ example: '2027-01-20' })
  date!: string;

  @ApiProperty({ example: 18 })
  salesCount!: number;

  @ApiProperty({ example: 1000000 })
  revenue!: number;

  @ApiProperty({ example: 50000 })
  returns!: number;

  @ApiProperty({ example: 950000 })
  net!: number;

  @ApiProperty({ example: 500000 })
  cash!: number;

  @ApiProperty({ example: 300000 })
  card!: number;

  @ApiProperty({ example: 150000 })
  transfer!: number;

  @ApiProperty({ example: 50000 })
  debt!: number;
}

export class ProductRefDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ enum: ['PIECE', 'KG', 'LITER', 'METER'], example: 'PIECE' })
  unit!: ProductUnit;
}

export class TopProductRowDto {
  @ApiProperty({ type: ProductRefDto })
  product!: ProductRefDto;

  @ApiProperty({ example: 42 })
  quantity!: number;

  @ApiProperty({ example: 546000 })
  revenue!: number;

  @ApiPropertyOptional({ nullable: true, example: 126000, description: 'Faqat OWNER uchun (MANAGER uchun null)' })
  profit!: number | null;
}

export class ProfitByDayDto {
  @ApiProperty({ example: '2027-01-20' })
  date!: string;

  @ApiProperty({ example: 950000 })
  revenue!: number;

  @ApiProperty({ example: 700000 })
  costOfGoods!: number;

  @ApiProperty({ example: 250000 })
  grossProfit!: number;
}

export class ProfitReportDto {
  @ApiProperty({ example: 950000 })
  revenue!: number;

  @ApiProperty({ example: 700000 })
  costOfGoods!: number;

  @ApiProperty({ example: 250000 })
  grossProfit!: number;

  @ApiProperty({ example: 120000 })
  expenses!: number;

  @ApiProperty({ example: 130000 })
  netProfit!: number;

  @ApiProperty({ type: [ProfitByDayDto] })
  byDay!: ProfitByDayDto[];
}

export class BranchRefDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Asosiy filial' })
  name!: string;
}

export class LowStockRowDto {
  @ApiProperty({ type: ProductRefDto })
  product!: ProductRefDto;

  @ApiProperty({ type: BranchRefDto })
  branch!: BranchRefDto;

  @ApiProperty({ example: 2 })
  quantity!: number;

  @ApiProperty({ example: 5 })
  minStock!: number;
}

export class CategoryRefDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Ichimliklar' })
  name!: string;
}

export class StockValueByCategoryDto {
  @ApiPropertyOptional({ type: CategoryRefDto, nullable: true })
  category!: CategoryRefDto | null;

  @ApiProperty({ example: 5000000 })
  cost!: number;

  @ApiProperty({ example: 6800000 })
  retail!: number;
}

export class StockValueDto {
  @ApiProperty({ example: 5000000 })
  totalCost!: number;

  @ApiProperty({ example: 6800000 })
  totalRetail!: number;

  @ApiProperty({ type: [StockValueByCategoryDto] })
  byCategory!: StockValueByCategoryDto[];
}

export class DebtorCustomerDto {
  @ApiProperty({ example: 10 })
  id!: number;

  @ApiProperty({ example: 'Valiyev Sardor' })
  fullName!: string;

  @ApiProperty({ example: '+998901234567' })
  phone!: string;

  @ApiProperty({ example: 450000 })
  debt!: number;

  @ApiPropertyOptional({ nullable: true, example: 1000000 })
  debtLimit!: number | null;
}

export class DebtorRowDto {
  @ApiProperty({ type: DebtorCustomerDto })
  customer!: DebtorCustomerDto;

  @ApiProperty({ example: 450000 })
  debt!: number;

  @ApiPropertyOptional({ nullable: true, example: '2027-01-19T08:00:00.000Z' })
  lastDebtAt!: string | null;

  @ApiPropertyOptional({ nullable: true, example: '2027-01-15T10:30:00.000Z' })
  lastPaymentAt!: string | null;
}
