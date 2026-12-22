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
  MinLength,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import { Unit } from '../../catalog/dto/index.js';
import { BranchShortDto, UserShortDto } from './stock.dto.js';

/** So'rov qatori: hisobdan chiqarish sababi + tovar va miqdor (T-32). */
export class WriteOffItemInputDto {
  @ApiProperty({ example: 41 })
  @Type(() => Number)
  @IsInt()
  productId!: number;

  @ApiProperty({ example: 2, description: 'Birlikka mos miqdor; qoldiqdan oshmaydi' })
  @Type(() => Number)
  @Min(0.001)
  quantity!: number;
}

/** So'rov: `POST /api/write-offs` — docs/api.md 4.6. */
export class CreateWriteOffDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  branchId!: number;

  @ApiProperty({ example: "Muddati o'tgan", minLength: 3, maxLength: 200 })
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  reason!: string;

  @ApiProperty({ type: [WriteOffItemInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => WriteOffItemInputDto)
  items!: WriteOffItemInputDto[];
}

/** Javob qatori: hisobdan chiqarilgan tovar. */
export class WriteOffItemDto {
  @ApiProperty({ example: 41 })
  productId!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  productName!: string;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 2 })
  quantity!: number;

  @ApiProperty({ example: 7500, nullable: true, description: "Tannarx (chiqim paytida)" })
  unitCost!: number | null;
}

/** Javob: hisobdan chiqarish hujjati — docs/api.md 3-bo'lim `WriteOff`. */
export class WriteOffDto {
  @ApiProperty({ example: 3 })
  id!: number;

  @ApiProperty({ example: 5 })
  number!: number;

  @ApiProperty({ type: BranchShortDto })
  branch!: BranchShortDto;

  @ApiProperty({ example: "Muddati o'tgan" })
  reason!: string;

  @ApiProperty({ type: [WriteOffItemDto] })
  items!: WriteOffItemDto[];

  @ApiProperty({ type: UserShortDto })
  createdBy!: UserShortDto;

  @ApiProperty({ example: '2026-01-10T09:30:00.000Z' })
  createdAt!: string;
}

/** So'rov: `GET /api/write-offs?branchId=&from=&to=&page=&pageSize=`. */
export class WriteOffQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1 })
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
