import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class ExpenseCategoryDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Ijara' })
  name!: string;

  @ApiProperty({ example: true })
  isActive!: boolean;
}

export class ExpenseCategoriesQueryDto {
  @ApiPropertyOptional({ default: false, description: 'Nofaol toifalarni ham ko\'rsatish' })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  includeInactive?: boolean;
}

export class CreateExpenseCategoryDto {
  @ApiProperty({ example: 'Reklama', description: 'Xarajat toifasi nomi' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Toifa nomi majburiy' })
  @MaxLength(80, { message: 'Toifa nomi 80 belgidan oshmasligi kerak' })
  name!: string;
}

export class UpdateExpenseCategoryDto {
  @ApiPropertyOptional({ example: 'Transport va yoqilg\'i' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Toifa nomi bo\'sh bo\'lishi mumkin emas' })
  @MaxLength(80, { message: 'Toifa nomi 80 belgidan oshmasligi kerak' })
  name?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
