import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';

export const ADMIN_PLAN_CODES = ['FREE', 'STANDARD', 'BUSINESS'] as const;
export type AdminPlanCode = (typeof ADMIN_PLAN_CODES)[number];

export const ADMIN_STORE_STATUSES = ['ACTIVE', 'BLOCKED'] as const;
export type AdminStoreStatus = (typeof ADMIN_STORE_STATUSES)[number];

export class AdminStoresQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: "Qidiruv: do'kon nomi, slug yoki ega telefoni" })
  @IsOptional()
  @IsString({ message: "Qidiruv matn bo'lishi kerak" })
  search?: string;

  @ApiPropertyOptional({ enum: ADMIN_PLAN_CODES, description: "Tarif bo'yicha filtr" })
  @IsOptional()
  @IsIn(ADMIN_PLAN_CODES, { message: "Tarif noto'g'ri" })
  plan?: AdminPlanCode;

  @ApiPropertyOptional({ enum: ADMIN_STORE_STATUSES, description: "Holat bo'yicha filtr" })
  @IsOptional()
  @IsIn(ADMIN_STORE_STATUSES, { message: "Holat noto'g'ri" })
  status?: AdminStoreStatus;
}

export class ChangeStorePlanDto {
  @ApiProperty({ enum: ADMIN_PLAN_CODES, example: 'STANDARD' })
  @IsIn(ADMIN_PLAN_CODES, { message: "Tarif noto'g'ri" })
  plan!: AdminPlanCode;

  @ApiProperty({ example: 1, minimum: 1, maximum: 12, description: 'Oylar soni (1–12)' })
  @IsInt({ message: "Oylar soni butun son bo'lishi kerak" })
  @Min(1, { message: "Kamida 1 oy bo'lishi kerak" })
  @Max(12, { message: "Ko'pi bilan 12 oy bo'lishi kerak" })
  months!: number;

  @ApiProperty({ example: 149000, minimum: 0, description: "To'lov summasi (so'm)" })
  @IsInt({ message: "Summa butun son bo'lishi kerak" })
  @Min(0, { message: "Summa manfiy bo'lishi mumkin emas" })
  amount!: number;

  @ApiPropertyOptional({ example: 'Click orqali to‘lov', maxLength: 500 })
  @IsOptional()
  @IsString({ message: "Izoh matn bo'lishi kerak" })
  @MaxLength(500, { message: "Izoh 500 belgidan oshmasligi kerak" })
  note?: string;
}

export class BlockStoreDto {
  @ApiProperty({ example: 'Qoida buzilgani uchun', minLength: 3, maxLength: 500 })
  @IsString({ message: "Sabab matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'Bloklash sababi kiritilishi shart' })
  @MinLength(3, { message: "Sabab kamida 3 belgidan iborat bo'lishi kerak" })
  @MaxLength(500, { message: "Sabab 500 belgidan oshmasligi kerak" })
  reason!: string;
}

export class AdminOwnerDto {
  @ApiProperty({ example: 'Demo Ega' })
  fullName!: string;

  @ApiProperty({ example: '+998900000001' })
  phone!: string;
}

export class AdminUsageDto {
  @ApiProperty({ example: 2 })
  branches!: number;

  @ApiProperty({ example: 4 })
  users!: number;

  @ApiProperty({ example: 120 })
  products!: number;
}

export class AdminUserShortDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Platforma Admin' })
  fullName!: string;
}

export class AdminSubscriptionPaymentDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ enum: ADMIN_PLAN_CODES, example: 'STANDARD' })
  plan!: AdminPlanCode;

  @ApiProperty({ example: 1 })
  months!: number;

  @ApiProperty({ example: 149000 })
  amount!: number;

  @ApiProperty({ type: String, nullable: true, example: "Sinovdan keyingi to'lov" })
  note!: string | null;

  @ApiProperty({ type: () => AdminUserShortDto })
  createdBy!: AdminUserShortDto;

  @ApiProperty({ example: '2027-01-12T10:00:00.000Z' })
  createdAt!: string;
}

export class AdminStoreDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Demo Market' })
  name!: string;

  @ApiProperty({ example: 'demo-market' })
  slug!: string;

  @ApiProperty({ enum: ADMIN_STORE_STATUSES, example: 'ACTIVE' })
  status!: AdminStoreStatus;

  @ApiProperty({ type: String, nullable: true, example: null })
  blockedReason!: string | null;

  @ApiProperty({ enum: ADMIN_PLAN_CODES, example: 'STANDARD' })
  plan!: AdminPlanCode;

  @ApiProperty({ enum: ADMIN_PLAN_CODES, example: 'STANDARD' })
  effectivePlan!: AdminPlanCode;

  @ApiProperty({ type: String, nullable: true, example: '2027-01-28T00:00:00.000Z' })
  planExpiresAt!: string | null;

  @ApiProperty({ type: () => AdminOwnerDto })
  owner!: AdminOwnerDto;

  @ApiProperty({ type: () => AdminUsageDto })
  usage!: AdminUsageDto;

  @ApiProperty({ example: 45, description: 'Oxirgi 30 kundagi sotuvlar soni (summasi emas)' })
  salesLast30d!: number;

  @ApiProperty({ type: String, nullable: true, example: '2026-12-28T09:15:00.000Z' })
  lastSaleAt!: string | null;

  @ApiProperty({ example: '2026-12-18T08:00:00.000Z' })
  createdAt!: string;
}

export class AdminStoreDetailDto extends AdminStoreDto {
  @ApiProperty({ type: [AdminSubscriptionPaymentDto] })
  payments!: AdminSubscriptionPaymentDto[];
}

export class AdminByPlanDto {
  @ApiProperty({ example: 1 })
  FREE!: number;

  @ApiProperty({ example: 1 })
  STANDARD!: number;

  @ApiProperty({ example: 0 })
  BUSINESS!: number;
}

export class AdminStatsDto {
  @ApiProperty({ example: 2 })
  storesTotal!: number;

  @ApiProperty({ example: 2 })
  activeLast7d!: number;

  @ApiProperty({ example: 2 })
  newLast30d!: number;

  @ApiProperty({ type: () => AdminByPlanDto })
  byPlan!: AdminByPlanDto;

  @ApiProperty({ example: 1 })
  trialing!: number;

  @ApiProperty({ example: 0 })
  blocked!: number;

  @ApiProperty({ example: 0, description: "Oxirgi 30 kundagi tarif to'lovlari summasi" })
  paymentsLast30d!: number;
}
