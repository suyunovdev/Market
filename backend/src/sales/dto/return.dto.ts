import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type as TransformType } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';

export type RefundMethodValue = 'CASH' | 'CARD' | 'TRANSFER' | 'DEBT';

export class CreateReturnItemDto {
  @ApiProperty({ example: 1, minimum: 1 })
  @TransformType(() => Number)
  @IsInt({ message: "Qator ID butun son bo'lishi kerak" })
  @Min(1)
  saleItemId!: number;

  @ApiProperty({ example: 1, maximum: 99999 })
  @TransformType(() => Number)
  @IsNumber({ maxDecimalPlaces: 3 }, { message: "Miqdor ko'pi bilan 3 xona kasr bo'lishi mumkin" })
  @IsPositive({ message: "Miqdor 0 dan katta bo'lishi kerak" })
  @Max(99999, { message: 'Miqdor 99 999 dan oshmasligi kerak' })
  quantity!: number;
}

export class CreateReturnDto {
  @ApiProperty({ type: [CreateReturnItemDto] })
  @IsArray()
  @ArrayMinSize(1, { message: "Kamida bitta qator tanlanishi kerak" })
  @ValidateNested({ each: true })
  @TransformType(() => CreateReturnItemDto)
  items!: CreateReturnItemDto[];

  @ApiProperty({ enum: ['CASH', 'CARD', 'TRANSFER', 'DEBT'], example: 'CASH' })
  @IsIn(['CASH', 'CARD', 'TRANSFER', 'DEBT'], { message: "Qaytarish usuli noto'g'ri" })
  refundMethod!: RefundMethodValue;

  @ApiProperty({ example: 'Tovar yaroqsiz', minLength: 3, maxLength: 200 })
  @IsString({ message: "Sabab matn bo'lishi kerak" })
  @MinLength(3, { message: "Sabab kamida 3 belgi bo'lishi kerak" })
  @MaxLength(200, { message: "Sabab ko'pi bilan 200 belgi bo'lishi kerak" })
  reason!: string;
}

export class ListReturnsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;

  @ApiPropertyOptional({ example: '2027-01-01' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "from sanasi YYYY-MM-DD formatida bo'lishi kerak" })
  from?: string;

  @ApiPropertyOptional({ example: '2027-01-31' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "to sanasi YYYY-MM-DD formatida bo'lishi kerak" })
  to?: string;
}

export class SaleReturnItemDto {
  @ApiProperty({ example: 1 })
  saleItemId!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  productName!: string;

  @ApiProperty({ example: 1 })
  quantity!: number;

  @ApiProperty({ example: 10000 })
  amount!: number;
}

export class SaleReturnDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 1 })
  number!: number;

  @ApiProperty({ example: 1 })
  saleId!: number;

  @ApiProperty({ example: 128 })
  saleNumber!: number;

  @ApiProperty({ enum: ['CASH', 'CARD', 'TRANSFER', 'DEBT'], example: 'CASH' })
  refundMethod!: RefundMethodValue;

  @ApiProperty({ example: 10000 })
  amount!: number;

  @ApiProperty({ example: 'Tovar yaroqsiz' })
  reason!: string;

  @ApiProperty({ type: [SaleReturnItemDto] })
  items!: SaleReturnItemDto[];

  @ApiProperty({ example: { id: 3, fullName: 'Aliyev Jasur' } })
  cashier!: { id: number; fullName: string };

  @ApiProperty({ example: '2027-01-14T06:00:00.000Z' })
  createdAt!: string;
}
