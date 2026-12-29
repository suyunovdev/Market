import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import { Unit } from '../../catalog/dto/index.js';
import { BranchShortDto, UserShortDto } from './stock.dto.js';

/** Ko'chirish qatori: tovar va miqdor (T-45). */
export class TransferItemInputDto {
  @ApiProperty({ example: 41 })
  @Type(() => Number)
  @IsInt()
  productId!: number;

  @ApiProperty({ example: 4, description: "Birlikka mos miqdor; manba qoldig'idan oshmaydi" })
  @Type(() => Number)
  @Min(0.001)
  quantity!: number;
}

/** So'rov: `POST /api/transfers` — docs/api.md 4.6. */
export class CreateTransferDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  fromBranchId!: number;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsInt()
  toBranchId!: number;

  @ApiPropertyOptional({ example: 'Hafta oxiri uchun', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;

  @ApiProperty({ type: [TransferItemInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => TransferItemInputDto)
  items!: TransferItemInputDto[];
}

/** Javob qatori: ko'chirilgan tovar. */
export class TransferItemDto {
  @ApiProperty({ example: 41 })
  productId!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  productName!: string;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 4 })
  quantity!: number;
}

/** Javob: ko'chirish hujjati — docs/api.md 3-bo'lim `StockTransfer`. */
export class StockTransferDto {
  @ApiProperty({ example: 6 })
  id!: number;

  @ApiProperty({ example: 2 })
  number!: number;

  @ApiProperty({ type: BranchShortDto })
  fromBranch!: BranchShortDto;

  @ApiProperty({ type: BranchShortDto })
  toBranch!: BranchShortDto;

  @ApiProperty({ example: 'Hafta oxiri uchun', nullable: true })
  note!: string | null;

  @ApiProperty({ type: [TransferItemDto] })
  items!: TransferItemDto[];

  @ApiProperty({ type: UserShortDto })
  createdBy!: UserShortDto;

  @ApiProperty({ example: '2026-01-16T10:00:00.000Z' })
  createdAt!: string;
}

/** So'rov: `GET /api/transfers?branchId=&from=&to=&page=&pageSize=`. */
export class TransferQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1, description: 'Manba yoki qabul qiluvchi filial' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;

  @ApiPropertyOptional({ example: '2026-01-01', description: 'YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ example: '2026-01-31', description: 'YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  to?: string;
}
