import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type as TransformType } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Matches, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';

export type SaleQuerySource = 'POS' | 'ONLINE';
export type ReceiptUnit = 'PIECE' | 'KG' | 'LITER' | 'METER';
export type ReceiptPaymentMethod = 'CASH' | 'CARD' | 'TRANSFER' | 'DEBT';

export class ListSalesQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;

  @ApiPropertyOptional({ example: 1, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt()
  @Min(1)
  shiftId?: number;

  @ApiPropertyOptional({ example: 3, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt()
  @Min(1)
  cashierId?: number;

  @ApiPropertyOptional({ example: 10, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt()
  @Min(1)
  customerId?: number;

  @ApiPropertyOptional({ enum: ['POS', 'ONLINE'] })
  @IsOptional()
  @IsIn(['POS', 'ONLINE'])
  source?: SaleQuerySource;

  @ApiPropertyOptional({ example: 128, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt()
  @Min(1)
  number?: number;

  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "from sanasi YYYY-MM-DD formatida bo'lishi kerak" })
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "to sanasi YYYY-MM-DD formatida bo'lishi kerak" })
  to?: string;
}

export class SaleShortDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 128 })
  number!: number;

  @ApiProperty({ enum: ['POS', 'ONLINE'], example: 'POS' })
  source!: SaleQuerySource;

  @ApiProperty({ example: { id: 3, fullName: 'Aliyev Jasur' } })
  cashier!: { id: number; fullName: string };

  @ApiProperty({
    type: Object,
    nullable: true,
    example: { id: 10, fullName: 'Karimov Aziz', phone: '+998901234567', debt: 50000, debtLimit: null },
  })
  customer!: {
    id: number;
    fullName: string;
    phone: string;
    debt: number;
    debtLimit: number | null;
  } | null;

  @ApiProperty({ example: 2 })
  itemsCount!: number;

  @ApiProperty({ example: 73500 })
  total!: number;

  @ApiProperty({ example: 0 })
  returnedAmount!: number;

  @ApiProperty({ example: '2026-12-28T05:12:44.120Z' })
  createdAt!: string;
}

export class SalesTotalsDto {
  @ApiProperty({ example: 1 })
  count!: number;

  @ApiProperty({ example: 73500 })
  total!: number;
}

export class SalesListResponseDto {
  @ApiProperty({ type: [SaleShortDto] })
  items!: SaleShortDto[];

  @ApiProperty({ example: 1 })
  total!: number;

  @ApiProperty({ example: 1 })
  page!: number;

  @ApiProperty({ example: 20 })
  pageSize!: number;

  @ApiProperty({ type: SalesTotalsDto })
  totals!: SalesTotalsDto;
}

export class ReceiptLineDto {
  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ enum: ['PIECE', 'KG', 'LITER', 'METER'], example: 'PIECE' })
  unit!: ReceiptUnit;

  @ApiProperty({ example: 2 })
  quantity!: number;

  @ApiProperty({ example: 12000 })
  unitPrice!: number;

  @ApiProperty({ example: 24000 })
  amount!: number;
}

export class ReceiptPaymentDto {
  @ApiProperty({ enum: ['CASH', 'CARD', 'TRANSFER', 'DEBT'], example: 'CASH' })
  method!: ReceiptPaymentMethod;

  @ApiProperty({ example: 50000 })
  amount!: number;
}

export class ReceiptDto {
  @ApiProperty({ example: 'Baraka market' })
  storeName!: string;

  @ApiProperty({ type: String, nullable: true, example: '+998901234567' })
  storePhone!: string | null;

  @ApiProperty({ type: String, nullable: true, example: 'Toshkent sh., Chilonzor' })
  storeAddress!: string | null;

  @ApiProperty({ example: 'Asosiy filial' })
  branchName!: string;

  @ApiProperty({ example: '№ 000128' })
  receiptNo!: string;

  @ApiProperty({ example: '2026-12-28T05:12:44.120Z' })
  createdAt!: string;

  @ApiProperty({ example: 'Aliyev Jasur' })
  cashier!: string;

  @ApiProperty({ type: String, nullable: true, example: null })
  customer!: string | null;

  @ApiProperty({ type: [ReceiptLineDto] })
  lines!: ReceiptLineDto[];

  @ApiProperty({ example: 73500 })
  subtotal!: number;

  @ApiProperty({ example: 0 })
  discountAmount!: number;

  @ApiProperty({ example: 0 })
  deliveryFee!: number;

  @ApiProperty({ example: 73500 })
  total!: number;

  @ApiProperty({ type: [ReceiptPaymentDto] })
  payments!: ReceiptPaymentDto[];

  @ApiProperty({ type: Number, nullable: true, example: 60000 })
  cashReceived!: number | null;

  @ApiProperty({ type: Number, nullable: true, example: 10000 })
  change!: number | null;

  @ApiProperty({ type: Number, nullable: true, example: null })
  customerDebtAfter!: number | null;

  @ApiProperty({ type: String, nullable: true, example: 'Xaridingiz uchun rahmat!' })
  footer!: string | null;

  @ApiProperty({ enum: [58, 80], example: 80 })
  width!: 58 | 80;
}
