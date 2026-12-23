import {
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

/** PATCH /api/store — do'kon sozlamalari. Barcha maydonlar ixtiyoriy. */
export class UpdateStoreDto {
  @IsOptional()
  @IsString()
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(/^[a-z0-9][a-z0-9-]{1,28}[a-z0-9]$/, {
    message: "Slug faqat kichik lotin harflari, raqam va '-' dan iborat bo'lsin (3-30 belgi)",
  })
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(30)
  phone?: string | null;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  address?: string | null;

  @IsOptional()
  @IsBoolean()
  allowNegativeStock?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(100)
  cashierMaxDiscountPercent?: number;

  @IsOptional()
  @IsInt()
  @Min(20)
  @Max(120)
  receiptWidth?: number;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  receiptFooter?: string | null;

  @IsOptional()
  @IsBoolean()
  onlineOrdersEnabled?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  onlineBranchId?: number | null;

  @IsOptional()
  @IsBoolean()
  deliveryEnabled?: boolean;

  @IsOptional()
  @IsInt()
  @Min(0)
  deliveryFee?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  minOrderAmount?: number;
}
