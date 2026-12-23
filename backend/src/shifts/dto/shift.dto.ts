import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type as TransformType } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Matches, MaxLength, Min } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';

export type ShiftStatusValue = 'OPEN' | 'CLOSED';

export class BranchShortDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Asosiy filial' })
  name!: string;
}

export class UserShortDto {
  @ApiProperty({ example: 3 })
  id!: number;

  @ApiProperty({ example: 'Aliyev Jasur' })
  fullName!: string;
}

export class ShiftDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ type: BranchShortDto })
  branch!: BranchShortDto;

  @ApiProperty({ type: UserShortDto })
  cashier!: UserShortDto;

  @ApiProperty({ enum: ['OPEN', 'CLOSED'], example: 'OPEN' })
  status!: ShiftStatusValue;

  @ApiProperty({ example: '2026-12-26T04:00:00.000Z' })
  openedAt!: string;

  @ApiProperty({ example: 100000, description: "Kassadagi boshlang'ich naqd pul (so'm)" })
  openingCash!: number;

  @ApiProperty({ type: String, nullable: true, example: null })
  closedAt!: string | null;

  @ApiProperty({ type: Number, nullable: true, example: null })
  expectedCash!: number | null;

  @ApiProperty({ type: Number, nullable: true, example: null })
  closingCash!: number | null;

  @ApiProperty({ type: Number, nullable: true, example: null })
  difference!: number | null;

  @ApiProperty({ type: String, nullable: true, example: null })
  note!: string | null;
}

export class OpenShiftDto {
  @ApiProperty({ example: 1, minimum: 1, description: 'Filial ID raqami' })
  @TransformType(() => Number)
  @IsInt({ message: "Filial ID butun son bo'lishi kerak" })
  @Min(1, { message: "Filial ID noto'g'ri" })
  branchId!: number;

  @ApiProperty({
    example: 100000,
    minimum: 0,
    description: "Kassadagi boshlang'ich naqd pul (so'm)",
  })
  @TransformType(() => Number)
  @IsInt({ message: "Boshlang'ich naqd butun son bo'lishi kerak" })
  @Min(0, { message: "Boshlang'ich naqd manfiy bo'lishi mumkin emas" })
  openingCash!: number;
}

export class CloseShiftDto {
  @ApiProperty({
    example: 310000,
    minimum: 0,
    description: "Kassir sanagan naqd pul (so'm)",
  })
  @TransformType(() => Number)
  @IsInt({ message: "Yakuniy naqd butun son bo'lishi kerak" })
  @Min(0, { message: "Yakuniy naqd manfiy bo'lishi mumkin emas" })
  closingCash!: number;

  @ApiPropertyOptional({ example: 'Hammasi joyida', maxLength: 500 })
  @IsOptional()
  @IsString({ message: "Izoh matn bo'lishi kerak" })
  @MaxLength(500, { message: "Izoh ko'pi bilan 500 belgi bo'lishi mumkin" })
  note?: string;
}

export class GetCurrentShiftQueryDto {
  @ApiPropertyOptional({ example: 1, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt({ message: "Filial ID butun son bo'lishi kerak" })
  @Min(1, { message: "Filial ID noto'g'ri" })
  branchId?: number;
}

export class ListShiftsQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 1, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt()
  @Min(1)
  branchId?: number;

  @ApiPropertyOptional({ example: 3, minimum: 1 })
  @IsOptional()
  @TransformType(() => Number)
  @IsInt()
  @Min(1)
  cashierId?: number;

  @ApiPropertyOptional({ enum: ['OPEN', 'CLOSED'] })
  @IsOptional()
  @IsIn(['OPEN', 'CLOSED'], { message: "Holat faqat OPEN yoki CLOSED bo'lishi kerak" })
  status?: ShiftStatusValue;

  @ApiPropertyOptional({ example: '2026-12-01', description: 'Toshkent sanasi (YYYY-MM-DD)' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "from sanasi YYYY-MM-DD formatida bo'lishi kerak" })
  from?: string;

  @ApiPropertyOptional({ example: '2026-12-31', description: 'Toshkent sanasi (YYYY-MM-DD)' })
  @IsOptional()
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { message: "to sanasi YYYY-MM-DD formatida bo'lishi kerak" })
  to?: string;
}
