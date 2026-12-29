import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export const SLUG_REGEX = /^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])?$/;

export class BranchDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Asosiy filial' })
  name!: string;

  @ApiPropertyOptional({ nullable: true, example: 'Toshkent sh., Chilonzor 1' })
  address!: string | null;

  @ApiPropertyOptional({ nullable: true, example: '+998901234567' })
  phone!: string | null;

  @ApiProperty({ example: true })
  isActive!: boolean;
}

export class ListBranchesQueryDto {
  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  includeInactive?: boolean;
}

export class CreateBranchDto {
  @ApiProperty({ example: 'Yunusobod filiali' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Filial nomi majburiy' })
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional({ example: 'Toshkent sh., Yunusobod 4' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(200)
  address?: string;

  @ApiPropertyOptional({ example: '+998901234567' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(30)
  phone?: string;
}

export class UpdateBranchDto {
  @ApiPropertyOptional({ example: 'Yunusobod filiali' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ nullable: true, example: 'Toshkent sh., Yunusobod 4' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(200)
  address?: string | null;

  @ApiPropertyOptional({ nullable: true, example: '+998901234567' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class StoreSettingsDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Baraka market' })
  name!: string;

  @ApiProperty({ example: 'baraka-market' })
  slug!: string;

  @ApiPropertyOptional({ nullable: true, example: '+998901234567' })
  phone!: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'Toshkent sh.' })
  address!: string | null;

  @ApiProperty({ example: false })
  allowNegativeStock!: boolean;

  @ApiProperty({ example: 5 })
  cashierMaxDiscountPercent!: number;

  @ApiProperty({ enum: [58, 80], example: 80 })
  receiptWidth!: 58 | 80;

  @ApiPropertyOptional({ nullable: true, example: 'Xaridingiz uchun rahmat!' })
  receiptFooter!: string | null;

  @ApiProperty({ example: false })
  onlineOrdersEnabled!: boolean;

  @ApiPropertyOptional({ nullable: true, example: 1 })
  onlineBranchId!: number | null;

  @ApiProperty({ example: false })
  deliveryEnabled!: boolean;

  @ApiProperty({ example: 0 })
  deliveryFee!: number;

  @ApiProperty({ example: 0 })
  minOrderAmount!: number;

  @ApiProperty({ example: 'http://localhost:5173/s/baraka-market' })
  vitrinaUrl!: string;

  @ApiPropertyOptional({ nullable: true, example: 'https://t.me/market_bot?start=s_baraka-market' })
  telegramUrl!: string | null;
}

export class UpdateStoreSettingsDto {
  @ApiPropertyOptional({ example: 'Baraka market' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ example: 'baraka-market', description: 'Faqat a-z, 0-9, -; 3-40 belgi' })
  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsString()
  @Matches(SLUG_REGEX, { message: 'Slug faqat kichik lotin harflari, raqam va chiziqchadan (3-40 belgi) iborat bo\'lishi kerak' })
  slug?: string;

  @ApiPropertyOptional({ nullable: true, example: '+998901234567' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 'Toshkent sh.' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(200)
  address?: string | null;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  allowNegativeStock?: boolean;

  @ApiPropertyOptional({ example: 5, minimum: 0, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  @Max(100)
  cashierMaxDiscountPercent?: number;

  @ApiPropertyOptional({ enum: [58, 80], example: 80 })
  @IsOptional()
  @Type(() => Number)
  @IsIn([58, 80])
  receiptWidth?: 58 | 80;

  @ApiPropertyOptional({ nullable: true, example: 'Xaridingiz uchun rahmat!' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(200)
  receiptFooter?: string | null;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  onlineOrdersEnabled?: boolean;

  @ApiPropertyOptional({ nullable: true, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  onlineBranchId?: number | null;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  deliveryEnabled?: boolean;

  @ApiPropertyOptional({ example: 15000, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  deliveryFee?: number;

  @ApiPropertyOptional({ example: 50000, minimum: 0 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  minOrderAmount?: number;
}

export class SlugAvailableQueryDto {
  @ApiProperty({ example: 'baraka-market' })
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @IsString()
  @IsNotEmpty()
  slug!: string;
}

export class SlugAvailableResponseDto {
  @ApiProperty({ example: true })
  available!: boolean;
}
