import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';

const toBool = ({ value }: { value: unknown }) => value === true || value === 'true' || value === '1';

/** POST /api/customers */
export class CreateCustomerDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  phone!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  debtLimit?: number;
}

/** PATCH /api/customers/:id */
export class UpdateCustomerDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName?: string;

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(30)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  debtLimit?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

/** GET /api/customers?search=&hasDebt=&page=&pageSize= */
export class ListCustomersDto extends PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Ism yoki telefon bo\'yicha qidiruv' })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiPropertyOptional({ description: 'Faqat qarzi borlarni ko\'rsatish' })
  @IsOptional()
  @Transform(toBool)
  @IsBoolean()
  hasDebt?: boolean;
}
