import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import { Unit } from '../../catalog/dto/index.js';
import { BranchShortDto, UserShortDto } from './stock.dto.js';

/** Hujjat holati (arxitektura.md 7.4). */
export enum DocStatus {
  DRAFT = 'DRAFT',
  POSTED = 'POSTED',
  CANCELLED = 'CANCELLED',
}

export class SupplierShortDto {
  @ApiProperty({ example: 5 })
  id!: number;

  @ApiProperty({ example: 'Baraka Optom' })
  name!: string;
}

export class ReceiptItemDto {
  @ApiProperty({ example: 101 })
  id!: number;

  @ApiProperty({ example: 41 })
  productId!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  productName!: string;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 10 })
  quantity!: number;

  @ApiProperty({ example: 2000, description: '1 birlik tannarxi (so\'m)' })
  unitCost!: number;

  @ApiProperty({ example: 20000, description: 'round(unitCost × quantity)' })
  amount!: number;
}

/** Javob: kirim hujjati — docs/api.md 4.6 `StockReceipt`. */
export class StockReceiptDto {
  @ApiProperty({ example: 7 })
  id!: number;

  @ApiProperty({ example: 12 })
  number!: number;

  @ApiProperty({ type: BranchShortDto })
  branch!: BranchShortDto;

  @ApiProperty({ type: SupplierShortDto, nullable: true })
  supplier!: SupplierShortDto | null;

  @ApiProperty({ enum: DocStatus, enumName: 'DocStatus', example: DocStatus.DRAFT })
  status!: DocStatus;

  @ApiProperty({ example: 20000 })
  total!: number;

  @ApiProperty({ example: 'Haftalik kirim', nullable: true })
  note!: string | null;

  @ApiProperty({ type: [ReceiptItemDto] })
  items!: ReceiptItemDto[];

  @ApiProperty({ type: UserShortDto })
  createdBy!: UserShortDto;

  @ApiProperty({ example: '2026-01-03T10:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: null, nullable: true })
  postedAt!: string | null;

  @ApiProperty({ type: UserShortDto, nullable: true })
  postedBy!: UserShortDto | null;
}

export class ReceiptItemInputDto {
  @ApiProperty({ example: 41 })
  @Type(() => Number)
  @IsInt()
  productId!: number;

  @ApiProperty({ example: 10, description: 'Birlikka mos miqdor (PIECE — butun; KG — 3 xonagacha)' })
  @Type(() => Number)
  @Min(0.001)
  quantity!: number;

  @ApiProperty({ example: 2000, description: '1 birlik tannarxi ≥ 0' })
  @Type(() => Number)
  @Min(0)
  @IsInt()
  unitCost!: number;
}

/** So'rov: kirim yaratish va to'liq almashtirish (PUT). */
export class CreateReceiptDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  branchId!: number;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  supplierId?: number;

  @ApiPropertyOptional({ example: 'Haftalik kirim', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;

  @ApiProperty({ type: [ReceiptItemInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => ReceiptItemInputDto)
  items!: ReceiptItemInputDto[];
}

export class ReceiptQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  supplierId?: number;

  @ApiPropertyOptional({ enum: DocStatus, enumName: 'DocStatus' })
  @IsOptional()
  @IsEnum(DocStatus)
  status?: DocStatus;

  @ApiPropertyOptional({ example: '2026-01-01', description: 'YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ example: '2026-01-31', description: 'YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  to?: string;
}

/** So'rov: T-32 hisobdan chiqarish (keyingi taskda ishlatiladi). */
export class WriteOffReasonDto {
  @ApiProperty({ example: 'Muddati o\'tgan' })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  reason!: string;
}
