import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import type { Role } from '../../generated/prisma/client.js';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export interface SupplierUserContext {
  id: number;
  fullName: string;
  role: Role;
  storeId?: number | null;
}

export class SupplierDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Coca-Cola Bottlers' })
  name!: string;

  @ApiPropertyOptional({ nullable: true, example: '+998901234567' })
  phone!: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'Haftada 2 marta' })
  note!: string | null;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: 1200000, description: 'Hisoblanadigan qarzimiz (bazada saqlanmaydi)' })
  debt!: number;
}

export class ListSuppliersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 'Coca' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  hasDebt?: boolean;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  includeInactive?: boolean;
}

export class CreateSupplierDto {
  @ApiProperty({ example: 'Coca-Cola Bottlers' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Yetkazib beruvchi nomi majburiy' })
  @MaxLength(120)
  name!: string;

  @ApiPropertyOptional({ example: '+998901234567' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'Haftada 2 marta' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(300)
  note?: string;
}

export class UpdateSupplierDto {
  @ApiPropertyOptional({ example: 'Coca-Cola Bottlers Uz' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ nullable: true, example: '+998901234567' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  phone?: string | null;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(300)
  note?: string | null;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class SupplierTotalsDto {
  @ApiProperty({ example: 1200000 })
  debt!: number;
}

export class SuppliersListResponseDto {
  @ApiProperty({ type: [SupplierDto] })
  items!: SupplierDto[];

  @ApiProperty({ example: 1 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  pageSize!: number;

  @ApiProperty({ type: SupplierTotalsDto })
  totals!: SupplierTotalsDto;
}

export interface SupplierRecord {
  id: number;
  storeId: number;
  name: string;
  phone: string | null;
  note: string | null;
  isActive: boolean;
}

export function buildSuppliersDebtListSql(storeId: number): { text: string; values: unknown[] } {
  return {
    text: `
      WITH receipts_debt AS (
        SELECT "supplierId", COALESCE(SUM("total"), 0)::bigint AS amount
        FROM "StockReceipt"
        WHERE "storeId" = $1 AND "status" = 'POSTED' AND "supplierId" IS NOT NULL
        GROUP BY "supplierId"
      ),
      payments_debt AS (
        SELECT "supplierId", COALESCE(SUM("amount"), 0)::bigint AS amount
        FROM "SupplierPayment" WHERE "storeId" = $1
        GROUP BY "supplierId"
      )
      SELECT s.*, (COALESCE(rd.amount, 0) - COALESCE(pd.amount, 0))::bigint AS debt
      FROM "Supplier" s
      LEFT JOIN receipts_debt rd ON rd."supplierId" = s.id
      LEFT JOIN payments_debt pd ON pd."supplierId" = s.id
      WHERE s."storeId" = $1
    `.trim(),
    values: [storeId],
  };
}
