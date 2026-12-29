import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, Min } from 'class-validator';
import type { ProductUnit } from '../dashboard.types.js';

export class DashboardQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Filial ID (berilmasa — hamma filiallar)' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;
}

export class DashboardByMethodDto {
  @ApiProperty({ example: 500000 })
  cash!: number;

  @ApiProperty({ example: 300000 })
  card!: number;

  @ApiProperty({ example: 150000 })
  transfer!: number;

  @ApiProperty({ example: 50000 })
  debt!: number;
}

export class DashboardSummaryDto {
  @ApiProperty({ example: '2027-01-23' })
  date!: string;

  @ApiProperty({ example: 18 })
  salesCount!: number;

  @ApiProperty({ example: 1000000 })
  revenue!: number;

  @ApiProperty({ example: 55556 })
  avgCheck!: number;

  @ApiProperty({ example: 20000 })
  discounts!: number;

  @ApiProperty({ type: DashboardByMethodDto })
  byMethod!: DashboardByMethodDto;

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

export class DashboardDayDto {
  @ApiProperty({ example: '2027-01-23' })
  date!: string;

  @ApiProperty({ example: 950000 })
  revenue!: number;

  @ApiProperty({ example: 18 })
  salesCount!: number;
}

export class DashboardProductRefDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ enum: ['PIECE', 'KG', 'LITER', 'METER'], example: 'PIECE' })
  unit!: ProductUnit;
}

export class DashboardTopProductDto {
  @ApiProperty({ type: DashboardProductRefDto })
  product!: DashboardProductRefDto;

  @ApiProperty({ example: 42 })
  quantity!: number;

  @ApiProperty({ example: 546000 })
  revenue!: number;

  @ApiPropertyOptional({ nullable: true, example: 126000, description: 'Faqat OWNER uchun (MANAGER uchun null)' })
  profit!: number | null;
}

export class DashboardUserRefDto {
  @ApiProperty({ example: 3 })
  id!: number;

  @ApiProperty({ example: 'Aliyev Jasur' })
  fullName!: string;
}

export class DashboardBranchRefDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Asosiy filial' })
  name!: string;
}

export class DashboardOpenShiftDto {
  @ApiProperty({ type: DashboardUserRefDto })
  cashier!: DashboardUserRefDto;

  @ApiProperty({ type: DashboardBranchRefDto })
  branch!: DashboardBranchRefDto;

  @ApiProperty({ example: '2027-01-23T04:00:00.000Z' })
  openedAt!: string;
}

export class DashboardResponseDto {
  @ApiProperty({ type: DashboardSummaryDto })
  today!: DashboardSummaryDto;

  @ApiProperty({ type: [DashboardDayDto] })
  last7Days!: DashboardDayDto[];

  @ApiProperty({ type: [DashboardTopProductDto], description: 'Oxirgi 7 kunning top 5 tovari' })
  topProducts7d!: DashboardTopProductDto[];

  @ApiProperty({ example: 4 })
  lowStockCount!: number;

  @ApiProperty({ example: 1250000 })
  customersDebt!: number;

  @ApiProperty({ example: 800000 })
  suppliersDebt!: number;

  @ApiProperty({ example: 3, description: 'NEW + CONFIRMED + READY buyurtmalar soni' })
  pendingOrders!: number;

  @ApiProperty({ type: [DashboardOpenShiftDto] })
  openShifts!: DashboardOpenShiftDto[];
}
