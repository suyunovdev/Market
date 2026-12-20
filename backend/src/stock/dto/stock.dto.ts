import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString } from 'class-validator';
import { PaginatedDto, PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import { Unit } from '../../catalog/dto/index.js';

/**
 * Harakat turlari (api.md 2-bo'lim, arxitektura.md 7.4).
 * T-05 da Prisma sxemasiga qo'shilgach — `generated/prisma/client.js` dan import qilinadi.
 */
export enum MovementType {
  RECEIPT = 'RECEIPT',
  SALE = 'SALE',
  RETURN = 'RETURN',
  WRITE_OFF = 'WRITE_OFF',
  ADJUSTMENT = 'ADJUSTMENT',
  TRANSFER_OUT = 'TRANSFER_OUT',
  TRANSFER_IN = 'TRANSFER_IN',
}

const toBoolean = ({ value }: { value: unknown }) => {
  if (value === 'true' || value === '1' || value === true) return true;
  if (value === 'false' || value === '0' || value === false) return false;
  return value;
};

export class BranchShortDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Asosiy filial' })
  name!: string;
}

/** Harakat tarixidagi tovar — kontraktda { id, name, unit } (shtrix-kodsiz). */
export class MovementProductShortDto {
  @ApiProperty({ example: 41 })
  id!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;
}

export class UserShortDto {
  @ApiProperty({ example: 3 })
  id!: number;

  @ApiProperty({ example: 'Husanjon Karimov' })
  fullName!: string;
}

export class StockProductShortDto {
  @ApiProperty({ example: 41 })
  id!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ example: '200000000417', nullable: true })
  barcode!: string | null;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;
}

/** Javob: qoldiq qatori — docs/api.md 4.6 `StockRow`. */
export class StockRowDto {
  @ApiProperty({ type: StockProductShortDto })
  product!: StockProductShortDto;

  @ApiProperty({ type: BranchShortDto })
  branch!: BranchShortDto;

  @ApiProperty({ example: 24 })
  quantity!: number;

  @ApiProperty({ example: 2 })
  reserved!: number;

  @ApiProperty({ example: 22, description: 'quantity − reserved' })
  available!: number;

  @ApiProperty({ example: 5, nullable: true })
  minStock!: number | null;

  @ApiProperty({ example: false, description: 'quantity ≤ minStock' })
  isLow!: boolean;

  @ApiProperty({ example: 7500, nullable: true, description: 'CASHIER uchun null' })
  costPrice!: number | null;

  @ApiProperty({ example: 180000, nullable: true, description: 'quantity × costPrice. CASHIER uchun null' })
  value!: number | null;
}

export class StockListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;

  @ApiPropertyOptional({ example: 'cola', description: 'Nom, shtrix-kod yoki artikul bo\'yicha' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiPropertyOptional({ example: true, description: 'Faqat quantity ≤ minStock' })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean()
  lowStock?: boolean;
}

/** Javob: qoldiq harakati — docs/api.md 4.6 `StockMovementRow`. */
export class StockMovementRowDto {
  @ApiProperty({ example: 120 })
  id!: number;

  @ApiProperty({ enum: MovementType, enumName: 'MovementType', example: MovementType.RECEIPT })
  type!: MovementType;

  @ApiProperty({ type: MovementProductShortDto })
  product!: MovementProductShortDto;

  @ApiProperty({ type: BranchShortDto })
  branch!: BranchShortDto;

  @ApiProperty({ example: 10, description: 'Musbat — kirim, manfiy — chiqim' })
  quantity!: number;

  @ApiProperty({ example: 24, description: 'Harakatdan keyingi qoldiq' })
  balanceAfter!: number;

  @ApiProperty({ example: 2000, nullable: true })
  unitCost!: number | null;

  @ApiProperty({ example: 'RECEIPT' })
  refType!: string;

  @ApiProperty({ example: 7 })
  refId!: number;

  @ApiProperty({ example: 12, nullable: true, description: 'Hujjat raqami' })
  refNumber!: number | null;

  @ApiProperty({ type: UserShortDto })
  user!: UserShortDto;

  @ApiProperty({ example: '2026-01-03T10:15:00.000Z' })
  createdAt!: string;
}

/** `GET /api/stock` qo'shimcha yig'masi: `totals.value` — faqat OWNER ko'radi. */
export class StockTotalsDto {
  @ApiProperty({ example: 4200000, nullable: true, description: 'OWNER uchun ombor qiymati, boshqalar uchun null' })
  value!: number | null;
}

export class StockListResponseDto extends PaginatedDto<StockRowDto> {
  @ApiProperty({ type: StockTotalsDto })
  totals!: StockTotalsDto;
}

export class StockMovementQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;

  @ApiPropertyOptional({ example: 41 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  productId?: number;

  @ApiPropertyOptional({ enum: MovementType, enumName: 'MovementType' })
  @IsOptional()
  @IsEnum(MovementType)
  type?: MovementType;

  @ApiPropertyOptional({ example: '2026-01-01', description: 'YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ example: '2026-01-31', description: 'YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  to?: string;
}

/** So'rov: `GET /api/pos/catalog?branchId=`. */
export class PosCatalogQueryDto {
  @ApiPropertyOptional({ example: 1, description: "Filial; berilmasa — foydalanuvchining asosiy filiali" })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;
}

/** Javob: kassa katalogi qatori — `GET /api/pos/catalog`. */
export class PosProductDto {
  @ApiProperty({ example: 41 })
  id!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ example: '200000000417', nullable: true })
  barcode!: string | null;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 10000 })
  salePrice!: number;

  @ApiProperty({ example: 2, nullable: true })
  categoryId!: number | null;

  @ApiProperty({ example: 22 })
  available!: number;

  @ApiProperty({ example: null, nullable: true, description: 'T-44 dan keyin rasm manzili' })
  imageUrl!: string | null;
}
