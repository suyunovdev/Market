import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
} from 'class-validator';

export const PAYMENT_METHODS = ['CASH', 'CARD', 'TRANSFER'] as const;
export type PaymentMethodValue = (typeof PAYMENT_METHODS)[number];

/** POST /api/customers/:id/payments — api.md 4.8 */
export class CreatePaymentDto {
  @ApiProperty({ example: 1 })
  @Transform(({ value }) => Number(value))
  @IsInt({ message: "branchId butun son bo'lishi kerak" })
  @Min(1, { message: "branchId 1 dan kichik bo'lmasin" })
  branchId!: number;

  @ApiProperty({ example: 50000 })
  @Transform(({ value }) => Number(value))
  @IsInt({ message: "Summa butun son bo'lishi kerak" })
  @Min(1, { message: "Summa 0 dan katta bo'lsin" })
  amount!: number;

  @ApiProperty({ enum: PAYMENT_METHODS, example: 'CASH' })
  @IsIn(PAYMENT_METHODS, { message: "To'lov usuli: CASH, CARD yoki TRANSFER" })
  method!: PaymentMethodValue;

  @ApiPropertyOptional({ example: 'Qo\'ldan qabul qilindi' })
  @IsOptional()
  @IsString({ message: "Izoh matn bo'lishi kerak" })
  @MaxLength(500, { message: 'Izoh 500 belgidan oshmasin' })
  note?: string;
}

/** POST /api/suppliers/:id/payments — api.md 4.9 */
export class CreateSupplierPaymentDto extends CreatePaymentDto {
  @ApiPropertyOptional({
    example: false,
    description: 'Smena kassasidan to\'lash. Shift moduli (T-33) qo\'shilgach ishlaydi',
  })
  @IsOptional()
  @IsBoolean({ message: 'fromShift true yoki false bo\'lsin' })
  fromShift?: boolean;
}

/** GET /api/customers/:id/ledger?from=&to= (sana: YYYY-MM-DD, Toshkent kuni) */
export class LedgerQueryDto {
  @ApiPropertyOptional({ example: '2026-12-01' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "from sanasi YYYY-MM-DD ko'rinishida bo'lsin" })
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-31' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "to sanasi YYYY-MM-DD ko'rinishida bo'lsin" })
  to?: string;
}
