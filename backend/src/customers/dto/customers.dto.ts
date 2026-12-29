import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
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

const trimString = ({ value }: { value: unknown }): unknown =>
  typeof value === 'string' ? value.trim() : value;

export class CustomerDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Valiyev Sardor' })
  fullName!: string;

  @ApiProperty({ example: '+998901234567' })
  phone!: string;

  @ApiPropertyOptional({ nullable: true, example: 'Doimiy mijoz' })
  note!: string | null;

  @ApiPropertyOptional({ nullable: true, example: 500000 })
  debtLimit!: number | null;

  @ApiProperty({ example: 50000, description: 'Hisoblanadigan qarz (bazada saqlanmaydi)' })
  debt!: number;

  @ApiProperty({ example: true })
  isActive!: boolean;

  @ApiProperty({ example: '2026-12-31T05:00:00.000Z' })
  createdAt!: string;
}

export class ListCustomersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 'Sardor' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  search?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @Transform(({ value }) => value === true || value === 'true')
  @IsBoolean()
  hasDebt?: boolean;
}

export class CreateCustomerDto {
  @ApiProperty({ example: 'Valiyev Sardor' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Mijoz ismi majburiy' })
  @MaxLength(120)
  fullName!: string;

  @ApiProperty({ example: '+998901234567' })
  @Transform(trimString)
  @IsString()
  @IsNotEmpty({ message: 'Telefon raqami majburiy' })
  phone!: string;

  @ApiPropertyOptional({ example: 'Doimiy mijoz' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(300)
  note?: string;

  @ApiPropertyOptional({ nullable: true, example: 500000, description: 'Faqat OWNER va MANAGER' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  debtLimit?: number | null;
}

export class UpdateCustomerDto {
  @ApiPropertyOptional({ example: 'Valiyev Sardorbek' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  fullName?: string;

  @ApiPropertyOptional({ example: '+998901234567' })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ nullable: true })
  @IsOptional()
  @Transform(trimString)
  @IsString()
  @MaxLength(300)
  note?: string | null;

  @ApiPropertyOptional({ nullable: true, example: 500000, description: 'Faqat OWNER va MANAGER' })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(0)
  debtLimit?: number | null;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class CustomerTotalsDto {
  @ApiProperty({ example: 450000 })
  debt!: number;
}

export class CustomersListResponseDto {
  @ApiProperty({ type: [CustomerDto] })
  items!: CustomerDto[];

  @ApiProperty({ example: 1 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  pageSize!: number;

  @ApiProperty({ type: CustomerTotalsDto })
  totals!: CustomerTotalsDto;
}
