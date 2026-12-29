import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Length,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto.js';
import { Unit } from '../../catalog/dto/index.js';
import { BranchShortDto, UserShortDto } from '../../stock/dto/stock.dto.js';
import { ALL_ORDER_STATUSES, OrderStatus } from '../order-status-rules.js';

const DELIVERY_TYPES = ['PICKUP', 'DELIVERY'] as const;
const ORDER_SOURCES = ['WEB', 'TELEGRAM'] as const;

/* ---------------------------------------------------------------- Ochiq API */

/** Bitta qator: tovar va miqdor (narx katalogdan olinadi, so'rovda yuborilmaydi). */
export class CreatePublicOrderItemDto {
  @ApiProperty({ example: 41 })
  @Type(() => Number)
  @IsInt()
  productId!: number;

  @ApiProperty({ example: 2 })
  @Type(() => Number)
  @IsNumber()
  quantity!: number;
}

/** `POST /api/public/stores/:slug/orders` tanasi. */
export class CreatePublicOrderDto {
  @ApiProperty({ example: 'Ali Valiyev' })
  @IsString()
  @Length(2, 100)
  customerName!: string;

  @ApiProperty({ example: '+998901234567' })
  @IsString()
  @Matches(/^\+?\d[\d\s-]{7,19}$/, { message: "Telefon raqam formati noto'g'ri" })
  phone!: string;

  @ApiProperty({ enum: DELIVERY_TYPES, example: 'PICKUP' })
  @IsIn(DELIVERY_TYPES)
  deliveryType!: (typeof DELIVERY_TYPES)[number];

  @ApiPropertyOptional({ example: 'Chilonzor, 12-uy', description: 'DELIVERY uchun majburiy' })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  address?: string;

  @ApiPropertyOptional({ example: 'Eshik oldiga qo\'ying' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;

  @ApiProperty({ type: [CreatePublicOrderItemDto] })
  @ValidateNested({ each: true })
  @Type(() => CreatePublicOrderItemDto)
  @ArrayMinSize(1)
  @ArrayMaxSize(30)
  items!: CreatePublicOrderItemDto[];

  @ApiPropertyOptional({ description: 'Telegram Mini App initData (T-57 tekshiradi)' })
  @IsOptional()
  @IsString()
  telegramInitData?: string;
}

/** `201` javobi — xaridor buyurtmasini kuzatishi uchun token. */
export class PublicOrderCreatedDto {
  @ApiProperty({ example: 1001 })
  number!: number;

  @ApiProperty({ example: '3f2a1b8c-...', description: 'Kuzatish havolasi uchun UUID' })
  publicToken!: string;

  @ApiProperty({ enum: ALL_ORDER_STATUSES, example: 'NEW' })
  status!: OrderStatus;

  @ApiProperty({ example: 75000 })
  total!: number;
}

export class PublicOrderItemDto {
  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  name!: string;

  @ApiProperty({ example: 2 })
  quantity!: number;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 24000, description: 'price × quantity' })
  amount!: number;
}

/** `GET /api/public/orders/:publicToken` — telefon, manzil va ichki maydonlar YO'Q. */
export class PublicOrderDto {
  @ApiProperty({ example: 1001 })
  number!: number;

  @ApiProperty({ enum: ALL_ORDER_STATUSES, example: 'CONFIRMED' })
  status!: OrderStatus;

  @ApiProperty({ example: 'Baraka Market' })
  storeName!: string;

  @ApiProperty({ example: '+998901234567', nullable: true })
  storePhone!: string | null;

  @ApiProperty({ enum: DELIVERY_TYPES, example: 'PICKUP' })
  deliveryType!: (typeof DELIVERY_TYPES)[number];

  @ApiProperty({ type: [PublicOrderItemDto] })
  items!: PublicOrderItemDto[];

  @ApiProperty({ example: 75000 })
  total!: number;

  @ApiProperty({ example: '2027-01-10T09:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: null, nullable: true })
  cancelReason!: string | null;
}

/* ------------------------------------------------------------- Panel API */

export class OrderItemDto {
  @ApiProperty({ example: 41 })
  productId!: number;

  @ApiProperty({ example: 'Coca-Cola 1,5 l' })
  productName!: string;

  @ApiProperty({ enum: Unit, enumName: 'Unit', example: Unit.PIECE })
  unit!: Unit;

  @ApiProperty({ example: 2 })
  quantity!: number;

  @ApiProperty({ example: 12000 })
  unitPrice!: number;

  @ApiProperty({ example: 24000 })
  amount!: number;

  @ApiProperty({ example: 8, description: 'Hozirgi bo\'sh qoldiq (onlayn filialda)' })
  available!: number;
}

/** docs/api.md 4.12 — `Order`. */
export class OrderDto {
  @ApiProperty({ example: 5 })
  id!: number;

  @ApiProperty({ example: 1001 })
  number!: number;

  @ApiProperty({ enum: ALL_ORDER_STATUSES, example: 'NEW' })
  status!: OrderStatus;

  @ApiProperty({ enum: ORDER_SOURCES, example: 'TELEGRAM' })
  source!: (typeof ORDER_SOURCES)[number];

  @ApiProperty({ type: BranchShortDto })
  branch!: BranchShortDto;

  @ApiProperty({ example: 'Ali Valiyev' })
  customerName!: string;

  @ApiProperty({ example: '+998901234567' })
  customerPhone!: string;

  @ApiProperty({ example: 12, nullable: true })
  customerId!: number | null;

  @ApiProperty({ enum: DELIVERY_TYPES, example: 'DELIVERY' })
  deliveryType!: (typeof DELIVERY_TYPES)[number];

  @ApiProperty({ example: 'Chilonzor, 12-uy', nullable: true })
  address!: string | null;

  @ApiProperty({ example: null, nullable: true })
  note!: string | null;

  @ApiProperty({ type: [OrderItemDto] })
  items!: OrderItemDto[];

  @ApiProperty({ example: 60000 })
  subtotal!: number;

  @ApiProperty({ example: 15000 })
  deliveryFee!: number;

  @ApiProperty({ example: 75000 })
  total!: number;

  @ApiProperty({ example: null, nullable: true })
  cancelReason!: string | null;

  @ApiProperty({ example: null, nullable: true })
  saleId!: number | null;

  @ApiProperty({ example: '2027-01-10T09:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: null, nullable: true })
  confirmedAt!: string | null;

  @ApiProperty({ example: null, nullable: true })
  readyAt!: string | null;

  @ApiProperty({ example: null, nullable: true })
  completedAt!: string | null;

  @ApiProperty({ example: null, nullable: true })
  cancelledAt!: string | null;

  @ApiProperty({ type: UserShortDto, nullable: true })
  handledBy!: UserShortDto | null;
}

/** `GET /api/orders?...` filtri. */
export class OrderQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: ALL_ORDER_STATUSES, example: 'NEW' })
  @IsOptional()
  @IsIn(ALL_ORDER_STATUSES)
  status?: OrderStatus;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  branchId?: number;

  @ApiPropertyOptional({ example: '2027-01-01', description: 'Toshkent kuni, YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ example: '2027-01-31', description: 'Toshkent kuni, YYYY-MM-DD' })
  @IsOptional()
  @IsString()
  to?: string;

  @ApiPropertyOptional({ example: '901234', description: 'Buyurtma raqami, ism yoki telefon' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

/** Menyu belgisi: faol buyurtmalar soni. */
export class OrderPendingCountDto {
  @ApiProperty({ example: 2 })
  new!: number;

  @ApiProperty({ example: 1 })
  confirmed!: number;

  @ApiProperty({ example: 0 })
  ready!: number;
}

/** `POST /api/orders/:id/status` — COMPLETED faqat `/complete` orqali. */
export class UpdateOrderStatusDto {
  @ApiProperty({ enum: ['CONFIRMED', 'READY', 'CANCELLED'], example: 'CONFIRMED' })
  @IsIn(['CONFIRMED', 'READY', 'CANCELLED'])
  status!: 'CONFIRMED' | 'READY' | 'CANCELLED';

  @ApiPropertyOptional({ example: 'Xaridor javob bermadi', description: 'CANCELLED uchun majburiy' })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  reason?: string;
}

export class OrderPaymentsDto {
  @ApiProperty({ example: 50000 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cash!: number;

  @ApiProperty({ example: 25000 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  card!: number;

  @ApiProperty({ example: 0 })
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  transfer!: number;
}

/** `POST /api/orders/:id/complete` — qarzga (debt) bo'lish mumkin emas. */
export class CompleteOrderDto {
  @ApiProperty({ type: OrderPaymentsDto })
  @ValidateNested()
  @Type(() => OrderPaymentsDto)
  payments!: OrderPaymentsDto;

  @ApiPropertyOptional({ example: 50000, description: 'Naqd berilgan pul, qaytim hisoblanadi' })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  cashReceived?: number;
}

export class CompleteOrderResponseDto {
  @ApiProperty({ type: OrderDto })
  order!: OrderDto;

  @ApiProperty({ example: 77 })
  saleId!: number;
}
