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
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import { Unit } from '../../catalog/dto/index.js';
import { BranchShortDto, UserShortDto } from './stock.dto.js';
import { DocStatus } from './receipt.dto.js';

export class InventoryCategoryShortDto {
  @ApiProperty({ example: 2 })
  id!: number;

  @ApiProperty({ example: 'Ichimliklar' })
  name!: string;
}

/** Javob qatori: inventarizatsiyadagi tovar. */
export class InventoryItemDto {
  @ApiProperty({ example: 41 })
  productId!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  productName!: string;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 10, description: 'Hozirgi qoldiq' })
  currentQty!: number;

  @ApiProperty({ example: 8, nullable: true })
  countedQty!: number | null;

  @ApiProperty({ example: 9, nullable: true, description: 'Yakunlashdagi qoldiq (DRAFT da null)' })
  expectedQty!: number | null;

  @ApiProperty({ example: -1, nullable: true, description: 'countedQty − expectedQty' })
  difference!: number | null;
}

/** Javob: inventarizatsiya hujjati — docs/api.md 3-bo'lim `Inventory`. */
export class InventoryDto {
  @ApiProperty({ example: 4 })
  id!: number;

  @ApiProperty({ example: 8 })
  number!: number;

  @ApiProperty({ type: BranchShortDto })
  branch!: BranchShortDto;

  @ApiProperty({ type: InventoryCategoryShortDto, nullable: true })
  category!: InventoryCategoryShortDto | null;

  @ApiProperty({ enum: DocStatus, enumName: 'DocStatus', example: DocStatus.DRAFT })
  status!: DocStatus;

  @ApiProperty({ example: 'Oylik sanash', nullable: true })
  note!: string | null;

  @ApiProperty({ type: [InventoryItemDto] })
  items!: InventoryItemDto[];

  @ApiProperty({ example: 12, description: 'Sanalgan qatorlar soni' })
  countedCount!: number;

  @ApiProperty({ example: 20, description: 'Jami qatorlar soni' })
  totalCount!: number;

  @ApiProperty({ type: UserShortDto })
  createdBy!: UserShortDto;

  @ApiProperty({ example: '2026-01-10T09:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: null, nullable: true })
  postedAt!: string | null;
}

/** So'rov: `POST /api/inventories`. */
export class CreateInventoryDto {
  @ApiProperty({ example: 1 })
  @Type(() => Number)
  @IsInt()
  branchId!: number;

  @ApiPropertyOptional({ example: 2, description: 'Berilmasa — filialdagi hamma faol tovar' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiPropertyOptional({ example: 'Oylik sanash', maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

/** So'rov qatori: sanash — `PATCH /api/inventories/:id/items`. */
export class InventoryCountInputDto {
  @ApiProperty({ example: 41 })
  @Type(() => Number)
  @IsInt()
  productId!: number;

  @ApiProperty({ example: 8, description: 'Haqiqatda sanalgan miqdor (≥ 0)' })
  @Type(() => Number)
  @Min(0)
  countedQty!: number;
}

export class PatchInventoryItemsDto {
  @ApiProperty({ type: [InventoryCountInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => InventoryCountInputDto)
  items!: InventoryCountInputDto[];
}

/** So'rov: `GET /api/inventories?branchId=&status=&page=&pageSize=`. */
export class InventoryQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;

  @ApiPropertyOptional({ enum: DocStatus, enumName: 'DocStatus' })
  @IsOptional()
  @IsEnum(DocStatus)
  status?: DocStatus;
}
