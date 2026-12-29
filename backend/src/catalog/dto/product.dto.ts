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

/**
 * O'lchov birligi (arxitektura.md 7.3).
 * T-05 da Prisma sxemasiga `Unit` qo'shilgach — `generated/prisma/client.js` dan import qilinadi.
 */
export enum Unit {
  PIECE = 'PIECE',
  KG = 'KG',
  LITER = 'LITER',
  METER = 'METER',
}

/** So'rovdagi "true"/"false" matnini haqiqiy boolean ga aylantiradi. */
const toBoolean = ({ value }: { value: unknown }) => {
  if (value === 'true' || value === '1' || value === true) return true;
  if (value === 'false' || value === '0' || value === false) return false;
  return value;
};

export class ProductCategoryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Ichimliklar' })
  name!: string;
}

export class ProductStockDto {
  @ApiProperty({ example: 24, description: 'Filialdagi jami qoldiq' })
  quantity!: number;

  @ApiProperty({ example: 2, description: 'Onlayn buyurtmalar uchun band' })
  reserved!: number;

  @ApiProperty({ example: 22, description: 'Sotish mumkin: quantity − reserved' })
  available!: number;
}

/** Javob: bitta tovar. docs/api.md — Product */
export class ProductDto {
  @ApiProperty({ example: 41 })
  id!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ type: ProductCategoryDto, nullable: true })
  category!: ProductCategoryDto | null;

  @ApiProperty({ example: '200000000417', nullable: true })
  barcode!: string | null;

  @ApiProperty({ example: 'CC-15', nullable: true, description: 'Ichki artikul (SKU)' })
  sku!: string | null;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 10000, description: 'Sotuv narxi (so\'m, Int)' })
  salePrice!: number;

  @ApiProperty({ example: 7500, nullable: true, description: 'O\'rtacha tannarx. CASHIER uchun null' })
  costPrice!: number | null;

  @ApiProperty({ example: 5, nullable: true, description: '"Kam qoldi" chegarasi' })
  minStock!: number | null;

  @ApiProperty({ example: false, description: 'Vitrinada ko\'rinadimi' })
  showOnline!: boolean;

  @ApiProperty({ example: null, nullable: true })
  description!: string | null;

  @ApiProperty({ example: null, nullable: true })
  imageUrl!: string | null;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ type: ProductStockDto, nullable: true, description: 'branchId berilsa to\'ladi' })
  stock!: ProductStockDto | null;

  @ApiProperty({ example: '2026-12-24T10:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2026-12-24T10:00:00.000Z' })
  updatedAt!: string;
}

/** POST /api/products */
export class CreateProductDto {
  @ApiProperty({ example: 'Coca-Cola 1,5 l', maxLength: 200 })
  @IsString({ message: "Nom matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'Nom kiritilishi shart' })
  @MaxLength(200, { message: "Nom 200 belgidan oshmasligi kerak" })
  name!: string;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  @IsEnum(Unit, { message: "Birlik PIECE, KG, LITER yoki METER bo'lishi kerak" })
  unit!: Unit;

  @ApiProperty({ example: 10000, description: 'Sotuv narxi (so\'m), 0 yoki katta' })
  @IsInt({ message: "Sotuv narxi butun son bo'lishi kerak" })
  @Min(0, { message: "Sotuv narxi manfiy bo'lmaydi" })
  salePrice!: number;

  @ApiPropertyOptional({ example: 1, description: 'Toifa id (majburiy emas)' })
  @IsOptional()
  @IsInt({ message: "Toifa id butun son bo'lishi kerak" })
  @Min(1, { message: "Toifa id 1 dan kichik bo'lmasligi kerak" })
  categoryId?: number;

  @ApiPropertyOptional({
    example: '200000000417',
    description: 'Faqat raqam va harf, 4–32 belgi, bo\'shliqsiz',
  })
  @IsOptional()
  @IsString({ message: "Shtrix-kod matn bo'lishi kerak" })
  @Matches(/^[A-Za-z0-9]{4,32}$/, {
    message: "Shtrix-kod faqat raqam va harfdan iborat, 4–32 belgi, bo'shliqsiz bo'lishi kerak",
  })
  barcode?: string;

  @ApiPropertyOptional({ example: 'CC-15', description: 'Ichki artikul' })
  @IsOptional()
  @IsString({ message: "Artikul matn bo'lishi kerak" })
  @MaxLength(64, { message: "Artikul 64 belgidan oshmasligi kerak" })
  sku?: string;

  @ApiPropertyOptional({ example: 5, description: '"Kam qoldi" chegarasi (birlikka mos miqdor)' })
  @IsOptional()
  @Type(() => Number)
  @Min(0, { message: "Kam qoldi chegarasi manfiy bo'lmaydi" })
  minStock?: number;

  @ApiPropertyOptional({ example: false, default: false })
  @IsOptional()
  @IsBoolean({ message: "showOnline true yoki false bo'lishi kerak" })
  showOnline?: boolean;

  @ApiPropertyOptional({ example: '1,5 litrli plastik butilka', maxLength: 1000 })
  @IsOptional()
  @IsString({ message: "Tavsif matn bo'lishi kerak" })
  @MaxLength(1000, { message: "Tavsif 1000 belgidan oshmasligi kerak" })
  description?: string;
}

/** PATCH /api/products/:id — barcha maydon ixtiyoriy, qo'shimcha `isActive` */
export class UpdateProductDto {
  @ApiPropertyOptional({ example: 'Coca-Cola 1,5 l', maxLength: 200 })
  @IsOptional()
  @IsString({ message: "Nom matn bo'lishi kerak" })
  @IsNotEmpty({ message: "Nom bo'sh bo'lishi mumkin emas" })
  @MaxLength(200, { message: "Nom 200 belgidan oshmasligi kerak" })
  name?: string;

  @ApiPropertyOptional({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  @IsOptional()
  @IsEnum(Unit, { message: "Birlik PIECE, KG, LITER yoki METER bo'lishi kerak" })
  unit?: Unit;

  @ApiPropertyOptional({ example: 11000 })
  @IsOptional()
  @IsInt({ message: "Sotuv narxi butun son bo'lishi kerak" })
  @Min(0, { message: "Sotuv narxi manfiy bo'lmaydi" })
  salePrice?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt({ message: "Toifa id butun son bo'lishi kerak" })
  @Min(1, { message: "Toifa id 1 dan kichik bo'lmasligi kerak" })
  categoryId?: number;

  @ApiPropertyOptional({ example: '200000000417' })
  @IsOptional()
  @IsString({ message: "Shtrix-kod matn bo'lishi kerak" })
  @Matches(/^[A-Za-z0-9]{4,32}$/, {
    message: "Shtrix-kod faqat raqam va harfdan iborat, 4–32 belgi, bo'shliqsiz bo'lishi kerak",
  })
  barcode?: string;

  @ApiPropertyOptional({ example: 'CC-15' })
  @IsOptional()
  @IsString({ message: "Artikul matn bo'lishi kerak" })
  @MaxLength(64, { message: "Artikul 64 belgidan oshmasligi kerak" })
  sku?: string;

  @ApiPropertyOptional({ example: 5 })
  @IsOptional()
  @Type(() => Number)
  @Min(0, { message: "Kam qoldi chegarasi manfiy bo'lmaydi" })
  minStock?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean({ message: "showOnline true yoki false bo'lishi kerak" })
  showOnline?: boolean;

  @ApiPropertyOptional({ example: 'Yangi tavsif', maxLength: 1000 })
  @IsOptional()
  @IsString({ message: "Tavsif matn bo'lishi kerak" })
  @MaxLength(1000, { message: "Tavsif 1000 belgidan oshmasligi kerak" })
  description?: string;

  @ApiPropertyOptional({ example: false, description: 'Nofaol qilish (o\'chirish o\'rniga)' })
  @IsOptional()
  @IsBoolean({ message: "isActive true yoki false bo'lishi kerak" })
  isActive?: boolean;
}

/** GET /api/products?search=&categoryId=&isActive=&branchId=&lowStock=&showOnline=&page=&pageSize= */
export class ProductQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 'cola', description: 'Nom, shtrix-kod yoki artikul bo\'yicha qidiruv' })
  @IsOptional()
  @IsString({ message: "Qidiruv matn bo'lishi kerak" })
  search?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Toifa id butun son bo'lishi kerak" })
  categoryId?: number;

  @ApiPropertyOptional({ example: true, description: 'Berilmasa — hammasi' })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: "isActive true yoki false bo'lishi kerak" })
  isActive?: boolean;

  @ApiPropertyOptional({ example: 1, description: 'Berilsa — har tovarga `stock` qo\'shiladi' })
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "Filial id butun son bo'lishi kerak" })
  branchId?: number;

  @ApiPropertyOptional({ example: true, description: 'Faqat qoldig\'i minStock dan kam bo\'lganlar' })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: "lowStock true yoki false bo'lishi kerak" })
  lowStock?: boolean;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(toBoolean)
  @IsBoolean({ message: "showOnline true yoki false bo'lishi kerak" })
  showOnline?: boolean;
}
