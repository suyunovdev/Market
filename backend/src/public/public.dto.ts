import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { PaginationQueryDto } from '../common/dto/pagination.dto.js';
import { Unit } from '../catalog/dto/index.js';

/** Javob: ochiq vitrina do'koni. docs/api.md — PublicStore (T-58). */
export class PublicStoreDto {
  @ApiProperty({ example: 'Baraka Market' })
  name!: string;

  @ApiProperty({ example: 'baraka' })
  slug!: string;

  @ApiProperty({ example: '+998901234567', nullable: true })
  phone!: string | null;

  @ApiProperty({ example: 'Toshkent, Chilonzor 5', nullable: true })
  address!: string | null;

  @ApiProperty({ example: true, description: 'Buyurtma qabul qilinadimi' })
  acceptsOrders!: boolean;

  @ApiProperty({ example: true })
  deliveryEnabled!: boolean;

  @ApiProperty({ example: 5000 })
  deliveryFee!: number;

  @ApiProperty({ example: 20000 })
  minOrderAmount!: number;
}

/** Javob: vitrinadagi tovar. Aniq qoldiq va tannarx yo'q. */
export class PublicProductDto {
  @ApiProperty({ example: 41 })
  id!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 10000 })
  price!: number;

  @ApiProperty({ nullable: true })
  description!: string | null;

  @ApiProperty({ nullable: true })
  imageUrl!: string | null;

  @ApiProperty({ nullable: true, example: 2 })
  categoryId!: number | null;

  @ApiProperty({ example: true, description: 'Onlayn filialda bo\'sh qoldiq > 0' })
  inStock!: boolean;
}

export class PublicCategoryDto {
  @ApiProperty({ example: 2 })
  id!: number;

  @ApiProperty({ example: 'Ichimliklar' })
  name!: string;
}

/** So'rov: vitrina tovarlari filtri (sahifalash bilan). */
export class PublicProductQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  categoryId?: number;

  @ApiPropertyOptional({ example: 'cola', description: 'Tovar nomi bo\'yicha qidiruv' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
