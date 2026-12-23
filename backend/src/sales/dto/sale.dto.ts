import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type as TransformType } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsInt,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';

export type SaleSourceValue = 'POS' | 'ONLINE';
export type UnitValue = 'PIECE' | 'KG' | 'LITER' | 'METER';

export class SaleBranchShortDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Asosiy filial' })
  name!: string;
}

export class SaleUserShortDto {
  @ApiProperty({ example: 3 })
  id!: number;

  @ApiProperty({ example: 'Aliyev Jasur' })
  fullName!: string;
}

export class SaleCustomerShortDto {
  @ApiProperty({ example: 10 })
  id!: number;

  @ApiProperty({ example: 'Karimov Aziz' })
  fullName!: string;

  @ApiProperty({ example: '+998901234567' })
  phone!: string;

  @ApiProperty({ example: 90000 })
  debt!: number;

  @ApiProperty({ type: Number, nullable: true, example: 100000 })
  debtLimit!: number | null;
}

export class SaleItemDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 41 })
  productId!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  productName!: string;

  @ApiProperty({ enum: ['PIECE', 'KG', 'LITER', 'METER'], example: 'PIECE' })
  unit!: UnitValue;

  @ApiProperty({ example: 2 })
  quantity!: number;

  @ApiProperty({ example: 12000 })
  unitPrice!: number;

  @ApiProperty({ example: 24000 })
  amount!: number;

  @ApiProperty({ example: 0 })
  returnedQty!: number;
}

export class SaleDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 128 })
  number!: number;

  @ApiProperty({ enum: ['POS', 'ONLINE'], example: 'POS' })
  source!: SaleSourceValue;

  @ApiProperty({ type: Number, nullable: true, example: null })
  orderId!: number | null;

  @ApiProperty({ type: SaleBranchShortDto })
  branch!: SaleBranchShortDto;

  @ApiProperty({ example: 1 })
  shiftId!: number;

  @ApiProperty({ type: SaleUserShortDto })
  cashier!: SaleUserShortDto;

  @ApiProperty({ type: SaleCustomerShortDto, nullable: true, example: null })
  customer!: SaleCustomerShortDto | null;

  @ApiProperty({ type: [SaleItemDto] })
  items!: SaleItemDto[];

  @ApiProperty({ example: 73500 })
  subtotal!: number;

  @ApiProperty({ example: 0 })
  discountAmount!: number;

  @ApiProperty({ type: String, nullable: true, example: null })
  discountReason!: string | null;

  @ApiProperty({ example: 0 })
  deliveryFee!: number;

  @ApiProperty({ example: 73500 })
  total!: number;

  @ApiProperty({ example: 50000 })
  cashAmount!: number;

  @ApiProperty({ example: 23500 })
  cardAmount!: number;

  @ApiProperty({ example: 0 })
  transferAmount!: number;

  @ApiProperty({ example: 0 })
  debtAmount!: number;

  @ApiProperty({ type: Number, nullable: true, example: 50000 })
  cashReceived!: number | null;

  @ApiProperty({ example: 0 })
  returnedAmount!: number;

  @ApiProperty({ example: '2026-12-28T05:12:44.120Z' })
  createdAt!: string;
}

export class CreateSaleItemDto {
  @ApiProperty({ example: 41, minimum: 1 })
  @TransformType(() => Number)
  @IsInt({ message: "Tovar ID butun son bo'lishi kerak" })
  @Min(1, { message: "Tovar ID noto'g'ri" })
  productId!: number;

  @ApiProperty({
    example: 1,
    maximum: 99999,
    description: "Miqdor (dona — butun, qolgani 3 xonagacha kasr; ko'pi bilan 99 999)",
  })
  @TransformType(() => Number)
  @IsNumber({ maxDecimalPlaces: 3 }, { message: "Miqdor ko'pi bilan 3 xona kasr bo'lishi mumkin" })
  @IsPositive({ message: "Miqdor 0 dan katta bo'lishi kerak" })
  @Max(99999, { message: 'Miqdor 99 999 dan oshmasligi kerak' })
  quantity!: number;
}

export class SalePaymentsDto {
  @ApiProperty({ example: 50000, minimum: 0 })
  @TransformType(() => Number)
  @IsInt({ message: "Naqd summa butun son bo'lishi kerak" })
  @Min(0, { message: "Naqd summa manfiy bo'lishi mumkin emas" })
  cash!: number;

  @ApiProperty({ example: 23500, minimum: 0 })
  @TransformType(() => Number)
  @IsInt({ message: "Karta summa butun son bo'lishi kerak" })
  @Min(0, { message: "Karta summa manfiy bo'lishi mumkin emas" })
  card!: number;

  @ApiProperty({ example: 0, minimum: 0 })
  @TransformType(() => Number)
  @IsInt({ message: "O'tkazma summa butun son bo'lishi kerak" })
  @Min(0, { message: "O'tkazma summa manfiy bo'lishi mumkin emas" })
  transfer!: number;

  @ApiProperty({ example: 0, minimum: 0 })
  @TransformType(() => Number)
  @IsInt({ message: "Qarz summa butun son bo'lishi kerak" })
  @Min(0, { message: "Qarz summa manfiy bo'lishi mumkin emas" })
  debt!: number;
}

export class CreateSaleDto {
  @ApiProperty({ example: 1, minimum: 1 })
  @TransformType(() => Number)
  @IsInt({ message: "Filial ID butun son bo'lishi kerak" })
  @Min(1, { message: "Filial ID noto'g'ri" })
  branchId!: number;

  @ApiPropertyOptional({ example: 10, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt({ message: "Mijoz ID butun son bo'lishi kerak" })
  @Min(1, { message: "Mijoz ID noto'g'ri" })
  customerId?: number;

  @ApiProperty({ type: [CreateSaleItemDto] })
  @IsArray({ message: "Tovarlar ro'yxati massiv bo'lishi kerak" })
  @ArrayMinSize(1, { message: "Kamida bitta tovar tanlanishi kerak" })
  @ValidateNested({ each: true })
  @TransformType(() => CreateSaleItemDto)
  items!: CreateSaleItemDto[];

  @ApiPropertyOptional({ example: 0, minimum: 0 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt({ message: "Chegirma summasi butun son bo'lishi kerak" })
  @Min(0, { message: "Chegirma manfiy bo'lishi mumkin emas" })
  discountAmount?: number;

  @ApiPropertyOptional({ example: 'Doimiy mijoz', maxLength: 200 })
  @IsOptional()
  @IsString({ message: "Chegirma sababi matn bo'lishi kerak" })
  @MaxLength(200, { message: "Chegirma sababi ko'pi bilan 200 belgi bo'lishi mumkin" })
  discountReason?: string;

  @ApiProperty({ type: SalePaymentsDto })
  @ValidateNested()
  @TransformType(() => SalePaymentsDto)
  payments!: SalePaymentsDto;

  @ApiPropertyOptional({ example: 50000, minimum: 0 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt({ message: "Mijoz bergan naqd butun son bo'lishi kerak" })
  @Min(0, { message: "Mijoz bergan naqd manfiy bo'lishi mumkin emas" })
  cashReceived?: number;
}
