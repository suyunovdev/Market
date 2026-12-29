import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, MaxLength } from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import { Unit } from '../../catalog/dto/index.js';

/** Ochiq do'kon ma'lumoti — docs/api.md 4.12 `PublicStore`. */
export class PublicStoreDto {
  @ApiProperty({ example: 'Baraka Market' })
  name!: string;

  @ApiProperty({ example: 'baraka' })
  slug!: string;

  @ApiProperty({ example: '+998901234567', nullable: true })
  phone!: string | null;

  @ApiProperty({ example: 'Chilonzor, 12-uy', nullable: true })
  address!: string | null;

  @ApiProperty({ example: true, description: 'Buyurtma qabul qiladimi' })
  acceptsOrders!: boolean;

  @ApiProperty({ example: true })
  deliveryEnabled!: boolean;

  @ApiProperty({ example: 15000 })
  deliveryFee!: number;

  @ApiProperty({ example: 50000 })
  minOrderAmount!: number;
}

/** Vitrina tovari — tannarx va aniq qoldiq YO'Q, faqat `inStock`. */
export class PublicProductDto {
  @ApiProperty({ example: 41 })
  id!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 12000 })
  price!: number;

  @ApiProperty({ example: "Gazli ichimlik, 1,5 litr", nullable: true })
  description!: string | null;

  @ApiProperty({ example: '/api/public/images/3f2a.png', nullable: true })
  imageUrl!: string | null;

  @ApiProperty({ example: 3, nullable: true })
  categoryId!: number | null;

  @ApiProperty({ example: true, description: 'Onlayn filialda mavjudmi' })
  inStock!: boolean;
}

/** Vitrinadagi toifa (faqat id va nom). */
export class PublicCategoryDto {
  @ApiProperty({ example: 3 })
  id!: number;

  @ApiProperty({ example: 'Ichimliklar' })
  name!: string;
}

/** So'rov: `GET /api/public/stores/:slug/products?categoryId=&search=&page=&pageSize=`. */
export class PublicProductQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ example: 3 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  categoryId?: number;

  @ApiPropertyOptional({ example: 'cola', description: 'Tovar nomi bo\'yicha qidiruv' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}
