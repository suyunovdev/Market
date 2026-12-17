import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

/** Javob: bitta toifa. docs/api.md — Category */
export class CategoryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Ichimliklar' })
  name!: string;

  @ApiProperty({ example: 0, description: 'Ro\'yxatdagi tartib raqami' })
  sortOrder!: number;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: 12, description: 'Shu toifadagi tovarlar soni' })
  productCount!: number;
}

/** POST /api/categories */
export class CreateCategoryDto {
  @ApiProperty({ example: 'Ichimliklar', maxLength: 100 })
  @IsString({ message: "Nom matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'Nom kiritilishi shart' })
  @MaxLength(100, { message: "Nom 100 belgidan oshmasligi kerak" })
  name!: string;

  @ApiPropertyOptional({ example: 0, default: 0, description: 'Ro\'yxatdagi tartib raqami' })
  @IsOptional()
  @IsInt({ message: "Tartib raqami butun son bo'lishi kerak" })
  @Min(0, { message: "Tartib raqami manfiy bo'lmaydi" })
  sortOrder?: number;
}

/** PATCH /api/categories/:id */
export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Ichimliklar', maxLength: 100 })
  @IsOptional()
  @IsString({ message: "Nom matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'Nom bo\'sh bo\'lishi mumkin emas' })
  @MaxLength(100, { message: "Nom 100 belgidan oshmasligi kerak" })
  name?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt({ message: "Tartib raqami butun son bo'lishi kerak" })
  @Min(0, { message: "Tartib raqami manfiy bo'lmaydi" })
  sortOrder?: number;

  @ApiPropertyOptional({ example: false, description: 'Nofaol qilish (o\'chirish o\'rniga)' })
  @IsOptional()
  @IsBoolean({ message: "isActive true yoki false bo'lishi kerak" })
  isActive?: boolean;
}
