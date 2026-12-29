import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length, MaxLength, MinLength } from 'class-validator';
import { Role } from '../../generated/prisma/client.js';

export type PlanCodeValue = 'FREE' | 'STANDARD' | 'BUSINESS';
export type StoreStatusValue = 'ACTIVE' | 'BLOCKED';

export class RegisterDto {
  @ApiProperty({ example: 'Baraka market', description: "Do'kon nomi (2-60 belgi)" })
  @IsString({ message: "Do'kon nomi matn bo'lishi kerak" })
  @Length(2, 60, { message: "Do'kon nomi 2-60 belgi bo'lishi kerak" })
  storeName!: string;

  @ApiProperty({ example: 'Aziz Karimov', description: "Do'kon egasining to'liq ismi" })
  @IsString({ message: "Ism matn bo'lishi kerak" })
  @Length(2, 100, { message: "Ism 2-100 belgi bo'lishi kerak" })
  fullName!: string;

  @ApiProperty({ example: '+998901234567', description: 'Telefon raqami (login ham shu)' })
  @IsString({ message: "Telefon raqami matn bo'lishi kerak" })
  @IsNotEmpty({ message: 'Telefon raqami kiritilishi shart' })
  @MaxLength(30, { message: 'Telefon raqami juda uzun' })
  phone!: string;

  @ApiProperty({ example: 'KuchliParol123!', description: 'Parol (kamida 8 belgi)' })
  @IsString({ message: "Parol matn bo'lishi kerak" })
  @MinLength(8, { message: "Parol kamida 8 belgi bo'lishi kerak" })
  @MaxLength(100, { message: 'Parol juda uzun' })
  password!: string;
}

/** docs/api.md, 3-bo'lim: StoreShort */
export class StoreShortDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Baraka market' })
  name!: string;

  @ApiProperty({ example: 'baraka-market' })
  slug!: string;

  @ApiProperty({ enum: ['FREE', 'STANDARD', 'BUSINESS'], example: 'STANDARD' })
  plan!: PlanCodeValue;

  @ApiProperty({ enum: ['FREE', 'STANDARD', 'BUSINESS'], example: 'STANDARD' })
  effectivePlan!: PlanCodeValue;

  @ApiProperty({ type: String, nullable: true, example: '2027-01-13T05:00:00.000Z' })
  planExpiresAt!: string | null;

  @ApiProperty({ enum: ['ACTIVE', 'BLOCKED'], example: 'ACTIVE' })
  status!: StoreStatusValue;
}

/** docs/api.md, 3-bo'lim: Me */
export class RegisterMeDto {
  @ApiProperty({ example: 1 })
  id!: number;

  @ApiProperty({ example: 'Aziz Karimov' })
  fullName!: string;

  @ApiProperty({ example: '+998901234567' })
  phone!: string;

  @ApiProperty({ example: 'OWNER', enum: Role, enumName: 'Role' })
  role!: Role;

  @ApiProperty({ type: Number, nullable: true, example: null })
  branchId!: number | null;

  @ApiProperty({ example: false })
  mustChangePassword!: boolean;

  @ApiProperty({ example: false })
  telegramLinked!: boolean;

  @ApiProperty({ type: StoreShortDto, nullable: true })
  store!: StoreShortDto | null;
}

/** POST /api/auth/register javobi (docs/api.md, 4.1). */
export class RegisterResponseDto {
  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken!: string;

  @ApiProperty({ type: RegisterMeDto })
  user!: RegisterMeDto;
}
